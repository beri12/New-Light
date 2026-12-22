import { BadRequestException, Body, Controller, Delete, Get, Header, Param, Post, Put, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import type { ZodType } from 'zod';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { AdminService } from './admin.service';
import {
  contentSettingsSchema,
  destinationSchema,
  enquiryUpdateSchema,
  faqSchema,
  gallerySchema,
  postSchema,
  siteSettingsSchema,
  testimonialSchema,
  tourSchema,
} from './schemas';

/** Validates a body with zod; field errors come back keyed by their path. */
function parse<T>(schema: ZodType<T>, body: unknown): T {
  const result = schema.safeParse(body);
  if (result.success) return result.data;
  const errors: Record<string, string> = {};
  for (const issue of result.error.issues) {
    const key = issue.path.join('.') || 'form';
    errors[key] ??= issue.message;
  }
  throw new BadRequestException({ message: 'Please correct the highlighted fields', errors });
}

const STAFF = ['ADMIN', 'BOOKING_MANAGER', 'CONTENT_MANAGER'] as const;

@ApiTags('admin')
@ApiBearerAuth()
@Controller('admin')
export class AdminController {
  constructor(private readonly admin: AdminService) {}

  @Get('overview')
  @Roles(...STAFF)
  overview() {
    return this.admin.overview();
  }

  // Enquiries and customers ----------------------------------------------------

  @Get('enquiries')
  @Roles('ADMIN', 'BOOKING_MANAGER')
  enquiries(@Query() query: { status?: string; kind?: string; q?: string; page?: string }) {
    return this.admin.enquiries(query);
  }

  @Get('enquiries.csv')
  @Roles('ADMIN', 'BOOKING_MANAGER')
  @Header('Content-Type', 'text/csv; charset=utf-8')
  @Header('Content-Disposition', 'attachment; filename="enquiries.csv"')
  enquiriesCsv() {
    return this.admin.enquiriesCsv();
  }

  @Get('enquiries/:id')
  @Roles('ADMIN', 'BOOKING_MANAGER')
  enquiry(@Param('id') id: string) {
    return this.admin.enquiry(id);
  }

  @Put('enquiries/:id')
  @Roles('ADMIN', 'BOOKING_MANAGER')
  updateEnquiry(@Param('id') id: string, @Body() body: unknown, @CurrentUser('sub') actor: string) {
    return this.admin.updateEnquiry(id, parse(enquiryUpdateSchema, body), actor);
  }

  @Get('customers')
  @Roles('ADMIN', 'BOOKING_MANAGER')
  customers(@Query('q') q?: string) {
    return this.admin.customers(q);
  }

  @Get('newsletter')
  @Roles('ADMIN')
  newsletter() {
    return this.admin.newsletter();
  }

  @Get('audit')
  @Roles('ADMIN')
  audit(@Query('page') page?: string) {
    return this.admin.auditLog(Number(page) || 1);
  }

  // Content ---------------------------------------------------------------------

  @Get('destination-options')
  @Roles(...STAFF)
  destinationOptions() {
    return this.admin.destinationOptions();
  }

  @Get('destinations')
  @Roles('ADMIN', 'CONTENT_MANAGER')
  destinations() {
    return this.admin.destinations();
  }
  @Get('destinations/:id')
  @Roles('ADMIN', 'CONTENT_MANAGER')
  destination(@Param('id') id: string) {
    return this.admin.destination(id);
  }
  @Post('destinations')
  @Roles('ADMIN', 'CONTENT_MANAGER')
  createDestination(@Body() body: unknown, @CurrentUser('sub') actor: string) {
    return this.admin.saveDestination(null, parse(destinationSchema, body), actor);
  }
  @Put('destinations/:id')
  @Roles('ADMIN', 'CONTENT_MANAGER')
  updateDestination(@Param('id') id: string, @Body() body: unknown, @CurrentUser('sub') actor: string) {
    return this.admin.saveDestination(id, parse(destinationSchema, body), actor);
  }
  @Delete('destinations/:id')
  @Roles('ADMIN')
  deleteDestination(@Param('id') id: string, @CurrentUser('sub') actor: string) {
    return this.admin.deleteDestination(id, actor);
  }

  @Get('tours')
  @Roles('ADMIN', 'CONTENT_MANAGER')
  tours() {
    return this.admin.tours();
  }
  @Get('tours/:id')
  @Roles('ADMIN', 'CONTENT_MANAGER')
  tour(@Param('id') id: string) {
    return this.admin.tour(id);
  }
  @Post('tours')
  @Roles('ADMIN', 'CONTENT_MANAGER')
  createTour(@Body() body: unknown, @CurrentUser('sub') actor: string) {
    return this.admin.saveTour(null, parse(tourSchema, body), actor);
  }
  @Put('tours/:id')
  @Roles('ADMIN', 'CONTENT_MANAGER')
  updateTour(@Param('id') id: string, @Body() body: unknown, @CurrentUser('sub') actor: string) {
    return this.admin.saveTour(id, parse(tourSchema, body), actor);
  }
  @Delete('tours/:id')
  @Roles('ADMIN')
  deleteTour(@Param('id') id: string, @CurrentUser('sub') actor: string) {
    return this.admin.deleteTour(id, actor);
  }

  @Get('posts')
  @Roles('ADMIN', 'CONTENT_MANAGER')
  posts() {
    return this.admin.posts();
  }
  @Get('posts/:id')
  @Roles('ADMIN', 'CONTENT_MANAGER')
  post(@Param('id') id: string) {
    return this.admin.post(id);
  }
  @Post('posts')
  @Roles('ADMIN', 'CONTENT_MANAGER')
  createPost(@Body() body: unknown, @CurrentUser('sub') actor: string) {
    return this.admin.savePost(null, parse(postSchema, body), actor);
  }
  @Put('posts/:id')
  @Roles('ADMIN', 'CONTENT_MANAGER')
  updatePost(@Param('id') id: string, @Body() body: unknown, @CurrentUser('sub') actor: string) {
    return this.admin.savePost(id, parse(postSchema, body), actor);
  }
  @Delete('posts/:id')
  @Roles('ADMIN', 'CONTENT_MANAGER')
  deletePost(@Param('id') id: string, @CurrentUser('sub') actor: string) {
    return this.admin.deletePost(id, actor);
  }

  @Get('faqs')
  @Roles('ADMIN', 'CONTENT_MANAGER')
  faqs() {
    return this.admin.faqs();
  }
  @Post('faqs')
  @Roles('ADMIN', 'CONTENT_MANAGER')
  createFaq(@Body() body: unknown, @CurrentUser('sub') actor: string) {
    return this.admin.saveFaq(null, parse(faqSchema, body), actor);
  }
  @Put('faqs/:id')
  @Roles('ADMIN', 'CONTENT_MANAGER')
  updateFaq(@Param('id') id: string, @Body() body: unknown, @CurrentUser('sub') actor: string) {
    return this.admin.saveFaq(id, parse(faqSchema, body), actor);
  }
  @Delete('faqs/:id')
  @Roles('ADMIN', 'CONTENT_MANAGER')
  deleteFaq(@Param('id') id: string, @CurrentUser('sub') actor: string) {
    return this.admin.deleteFaq(id, actor);
  }

  @Get('gallery')
  @Roles('ADMIN', 'CONTENT_MANAGER')
  gallery() {
    return this.admin.gallery();
  }
  @Post('gallery')
  @Roles('ADMIN', 'CONTENT_MANAGER')
  createGalleryItem(@Body() body: unknown, @CurrentUser('sub') actor: string) {
    return this.admin.saveGalleryItem(null, parse(gallerySchema, body), actor);
  }
  @Put('gallery/:id')
  @Roles('ADMIN', 'CONTENT_MANAGER')
  updateGalleryItem(@Param('id') id: string, @Body() body: unknown, @CurrentUser('sub') actor: string) {
    return this.admin.saveGalleryItem(id, parse(gallerySchema, body), actor);
  }
  @Delete('gallery/:id')
  @Roles('ADMIN', 'CONTENT_MANAGER')
  deleteGalleryItem(@Param('id') id: string, @CurrentUser('sub') actor: string) {
    return this.admin.deleteGalleryItem(id, actor);
  }

  @Get('testimonials')
  @Roles('ADMIN', 'CONTENT_MANAGER')
  testimonials() {
    return this.admin.testimonials();
  }
  @Post('testimonials')
  @Roles('ADMIN', 'CONTENT_MANAGER')
  createTestimonial(@Body() body: unknown, @CurrentUser('sub') actor: string) {
    return this.admin.saveTestimonial(null, parse(testimonialSchema, body), actor);
  }
  @Put('testimonials/:id')
  @Roles('ADMIN', 'CONTENT_MANAGER')
  updateTestimonial(@Param('id') id: string, @Body() body: unknown, @CurrentUser('sub') actor: string) {
    return this.admin.saveTestimonial(id, parse(testimonialSchema, body), actor);
  }
  @Delete('testimonials/:id')
  @Roles('ADMIN', 'CONTENT_MANAGER')
  deleteTestimonial(@Param('id') id: string, @CurrentUser('sub') actor: string) {
    return this.admin.deleteTestimonial(id, actor);
  }

  // Settings ---------------------------------------------------------------------

  @Get('settings')
  @Roles('ADMIN')
  settings() {
    return this.admin.siteSettings();
  }
  @Put('settings')
  @Roles('ADMIN')
  saveSettings(@Body() body: unknown, @CurrentUser('sub') actor: string) {
    return this.admin.saveSiteSettings(parse(siteSettingsSchema, body), actor);
  }
  @Get('settings/content')
  @Roles('ADMIN', 'CONTENT_MANAGER')
  contentSettings() {
    return this.admin.contentSettings();
  }
  @Put('settings/content')
  @Roles('ADMIN', 'CONTENT_MANAGER')
  saveContentSettings(@Body() body: unknown, @CurrentUser('sub') actor: string) {
    return this.admin.saveContentSettings(parse(contentSettingsSchema, body), actor);
  }
}
