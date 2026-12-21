import { Controller, Get, Injectable, Module, NotFoundException, Param, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Prisma } from '@prisma/client';
import { Public } from '../common/decorators/public.decorator';
import { PaginationQueryDto, paginate } from '../common/dto/pagination.dto';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ExperiencesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: PaginationQueryDto, destination?: string) {
    const where: Prisma.ExperienceWhereInput = {
      state: 'PUBLISHED',
      deletedAt: null,
      ...(destination ? { destination: { slug: destination } } : {}),
      ...(query.q ? { title: { contains: query.q, mode: 'insensitive' } } : {}),
    };
    const [data, total] = await this.prisma.$transaction([
      this.prisma.experience.findMany({
        where,
        include: { destination: { select: { name: true, slug: true } } },
        orderBy: { pricePerPerson: 'asc' },
        skip: query.skip,
        take: query.perPage,
      }),
      this.prisma.experience.count({ where }),
    ]);
    return paginate(data, total, query);
  }

  async findBySlug(slug: string) {
    const experience = await this.prisma.experience.findFirst({
      where: { slug, state: 'PUBLISHED', deletedAt: null },
      include: {
        destination: { select: { name: true, slug: true } },
        vendor: { select: { businessName: true, slug: true } },
        reviews: { where: { status: 'PUBLISHED' }, take: 10, orderBy: { createdAt: 'desc' } },
      },
    });
    if (!experience) throw new NotFoundException('Experience not found');
    return experience;
  }
}

@ApiTags('experiences')
@Controller('experiences')
export class ExperiencesController {
  constructor(private readonly experiences: ExperiencesService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'Half day and day experiences' })
  findAll(@Query() query: PaginationQueryDto, @Query('destination') destination?: string) {
    return this.experiences.findAll(query, destination);
  }

  @Public()
  @Get(':slug')
  @ApiOperation({ summary: 'One experience' })
  findOne(@Param('slug') slug: string) {
    return this.experiences.findBySlug(slug);
  }
}

@Module({
  controllers: [ExperiencesController],
  providers: [ExperiencesService],
  exports: [ExperiencesService],
})
export class ExperiencesModule {}
