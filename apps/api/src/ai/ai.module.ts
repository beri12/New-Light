import {
  Body,
  Controller,
  Injectable,
  Logger,
  Module,
  Post,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ApiOperation, ApiProperty, ApiPropertyOptional, ApiTags } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsInt, IsNumber, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';
import { Public } from '../common/decorators/public.decorator';
import { dec, money, toMoneyString } from '../common/money';
import { PrismaService } from '../prisma/prisma.service';

export class ItineraryRequestDto {
  @ApiProperty({ example: 1500, description: 'Total budget per person' })
  @Type(() => Number)
  @IsNumber()
  @Min(50)
  budget!: number;

  @ApiProperty({ example: 7 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(60)
  days!: number;

  @ApiPropertyOptional({ example: ['HISTORICAL', 'RELIGIOUS_HERITAGE'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  interests?: string[];

  @ApiPropertyOptional({ example: 2 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(20)
  travellers?: number;

  @ApiPropertyOptional({ example: 'January' })
  @IsOptional()
  @IsString()
  @MaxLength(40)
  month?: string;

  @ApiPropertyOptional({ description: 'Free text from the chat box' })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  message?: string;
}

interface PlannedDay {
  day: number;
  destination: string;
  note: string;
}

/**
 * The assistant plans from platform inventory only.
 *
 * Prices, seats and dates come from the database, never from the model. When
 * an OpenAI key is configured the model is used to write the prose around that
 * data; without one the plan is still returned, just without the narrative.
 * Nothing here invents availability or visa rules.
 */
@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  async plan(dto: ItineraryRequestDto) {
    const travellers = dto.travellers ?? 1;
    const perPersonBudget = dec(dto.budget);

    // 1. Real tours that fit the length and the budget, with seats left.
    const tours = await this.prisma.tour.findMany({
      where: {
        state: 'PUBLISHED',
        deletedAt: null,
        durationDays: { lte: dto.days + 2 },
        basePrice: { lte: perPersonBudget },
        ...(dto.interests?.length ? { category: { in: dto.interests as never[] } } : {}),
        departures: {
          some: { startDate: { gte: new Date() }, status: { in: ['SCHEDULED', 'GUARANTEED'] } },
        },
      },
      include: {
        destinations: { select: { name: true, slug: true, recommendedDays: true } },
        itinerary: { orderBy: { dayNumber: 'asc' } },
        departures: {
          where: { startDate: { gte: new Date() }, status: { in: ['SCHEDULED', 'GUARANTEED'] } },
          orderBy: { startDate: 'asc' },
          take: 3,
        },
      },
      orderBy: [{ ratingAverage: 'desc' }, { basePrice: 'asc' }],
      take: 5,
    });

    const matches = tours
      .map((tour) => {
        const departures = tour.departures
          .map((departure) => ({
            id: departure.id,
            startDate: departure.startDate.toISOString().slice(0, 10),
            seatsAvailable: departure.seatsTotal - departure.seatsBooked - departure.seatsHeld,
            price: toMoneyString(departure.priceOverride ?? tour.basePrice),
          }))
          .filter((departure) => departure.seatsAvailable >= travellers);
        return { tour, departures };
      })
      .filter((match) => match.departures.length > 0);

    // 2. A day plan. If a tour covers the whole trip, use its own itinerary.
    let days: PlannedDay[] = [];
    const best = matches[0];
    if (best && best.tour.itinerary.length > 0) {
      days = best.tour.itinerary.slice(0, dto.days).map((entry) => ({
        day: entry.dayNumber,
        destination: entry.title,
        note: entry.description,
      }));
    } else {
      const destinations = await this.prisma.destination.findMany({
        where: {
          state: 'PUBLISHED',
          deletedAt: null,
          ...(dto.interests?.length ? { categories: { hasSome: dto.interests as never[] } } : {}),
        },
        orderBy: [{ isFeatured: 'desc' }, { name: 'asc' }],
        take: Math.max(2, Math.ceil(dto.days / 2)),
      });

      let day = 1;
      for (const destination of destinations) {
        const stay = Math.min(destination.recommendedDays ?? 2, dto.days - day + 1);
        if (stay <= 0) break;
        for (let offset = 0; offset < stay; offset += 1) {
          days.push({
            day: day + offset,
            destination: destination.name,
            note: destination.summary,
          });
        }
        day += stay;
        if (day > dto.days) break;
      }
    }

    // 3. Costs, from real prices only.
    const tourCost = best ? money(dec(best.departures[0].price).times(travellers)) : dec(0);
    const estimate = {
      currency: 'USD',
      tours: toMoneyString(tourCost),
      perPerson: best ? best.departures[0].price : null,
      note: best
        ? 'Taken from the live price of the matching departure.'
        : 'No tour matched this budget and length, so no price is quoted.',
    };

    const narrative = await this.narrate(dto, matches, days, estimate);

    return {
      request: { budget: dto.budget, days: dto.days, travellers, month: dto.month ?? null },
      days,
      recommendedTours: matches.map((match) => ({
        slug: match.tour.slug,
        title: match.tour.title,
        durationDays: match.tour.durationDays,
        currency: match.tour.currency,
        departures: match.departures,
      })),
      estimate,
      narrative,
      disclaimer:
        'Seats, dates and prices come from current platform inventory. Visa and entry requirements are not given here, see the official guidance on the travel information page.',
    };
  }

  /** Optional prose layer. Returns null when no model is configured. */
  private async narrate(
    dto: ItineraryRequestDto,
    matches: Array<{ tour: { title: string; durationDays: number }; departures: Array<{ startDate: string; price: string }> }>,
    days: PlannedDay[],
    estimate: { tours: string; perPerson: string | null },
  ): Promise<string | null> {
    if (!this.config.get<boolean>('ai.enabled')) return null;
    const apiKey = this.config.get<string>('ai.apiKey');
    if (!apiKey) return null;

    const facts = {
      request: dto,
      plan: days,
      tours: matches.map((match) => ({
        title: match.tour.title,
        durationDays: match.tour.durationDays,
        nextDeparture: match.departures[0],
      })),
      estimate,
    };

    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: this.config.get<string>('ai.model', 'gpt-4o-mini'),
          temperature: 0.4,
          messages: [
            {
              role: 'system',
              content:
                'You are a travel assistant for an Ethiopian tour marketplace. Write a short, warm summary of the itinerary you are given. Use only the facts in the JSON: never invent prices, seat counts, dates, or visa rules. If a fact is missing, say it is not available. Four sentences at most.',
            },
            { role: 'user', content: JSON.stringify(facts) },
          ],
        }),
      });

      if (!response.ok) {
        this.logger.warn(`Assistant narration failed with ${response.status}`);
        return null;
      }
      const payload = (await response.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      return payload.choices?.[0]?.message?.content ?? null;
    } catch (err) {
      this.logger.warn(`Assistant narration error: ${(err as Error).message}`);
      return null;
    }
  }

  /** Natural language destination search, still answered from the database. */
  async search(query: string) {
    const destinations = await this.prisma.destination.findMany({
      where: {
        state: 'PUBLISHED',
        deletedAt: null,
        OR: [
          { name: { contains: query, mode: 'insensitive' } },
          { summary: { contains: query, mode: 'insensitive' } },
          { guide: { contains: query, mode: 'insensitive' } },
          { travelTips: { contains: query, mode: 'insensitive' } },
        ],
      },
      select: { slug: true, name: true, region: true, summary: true, coverImageUrl: true },
      take: 8,
    });
    if (destinations.length === 0) {
      throw new ServiceUnavailableException('No destination matched that search');
    }
    return destinations;
  }
}

@ApiTags('travel assistant')
@Controller('assistant')
export class AiController {
  constructor(private readonly ai: AiService) {}

  @Public()
  @Post('itinerary')
  @ApiOperation({ summary: 'Build an itinerary from live inventory' })
  itinerary(@Body() dto: ItineraryRequestDto) {
    return this.ai.plan(dto);
  }

  @Public()
  @Post('search')
  @ApiOperation({ summary: 'Natural language destination search' })
  search(@Body() body: { query: string }) {
    return this.ai.search(body.query ?? '');
  }
}

@Module({
  imports: [ConfigModule],
  controllers: [AiController],
  providers: [AiService],
  exports: [AiService],
})
export class AiModule {}
