import { BadRequestException, Controller, Get, Param, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Public } from '../common/decorators/public.decorator';
import { ContentService } from './content.service';
import { parseLocale as readLocale } from './localize';

function parseLocale(value: unknown) {
  const locale = readLocale(value);
  if (!locale) throw new BadRequestException('Unsupported locale');
  return locale;
}

/** Read-only, localized public content: `?locale=en|am|om|ar|es|fr`. */
@ApiTags('content')
@Public()
@Controller('content')
export class ContentController {
  constructor(private readonly content: ContentService) {}

  @Get('destinations')
  destinations(@Query('locale') locale?: string) {
    return this.content.destinations(parseLocale(locale));
  }

  @Get('destinations/:slug')
  destination(@Param('slug') slug: string, @Query('locale') locale?: string) {
    return this.content.destination(parseLocale(locale), slug);
  }

  @Get('tours')
  tours(@Query('locale') locale?: string) {
    return this.content.tours(parseLocale(locale));
  }

  @Get('tours/:slug')
  tour(@Param('slug') slug: string, @Query('locale') locale?: string) {
    return this.content.tour(parseLocale(locale), slug);
  }

  @Get('posts')
  posts(@Query('locale') locale?: string) {
    return this.content.posts(parseLocale(locale));
  }

  @Get('posts/:slug')
  post(@Param('slug') slug: string, @Query('locale') locale?: string) {
    return this.content.post(parseLocale(locale), slug);
  }

  @Get('faqs')
  faqs(@Query('locale') locale?: string) {
    return this.content.faqs(parseLocale(locale));
  }

  @Get('gallery')
  gallery(@Query('locale') locale?: string) {
    return this.content.gallery(parseLocale(locale));
  }

  @Get('testimonials')
  testimonials(@Query('locale') locale?: string) {
    return this.content.testimonials(parseLocale(locale));
  }

  @Get('settings')
  settings() {
    return this.content.settings();
  }
}
