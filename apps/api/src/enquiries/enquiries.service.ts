import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { ENQUIRY_EMAIL } from '@selam/content/emails';
import { validateEnquiry, type AnyEnquiry } from '@selam/content/enquiry';
import { Prisma, type EnquiryKind } from '@prisma/client';
import { AuditService } from '../common/audit/audit.service';
import { escapeHtml, MailService } from '../mail/mail.service';
import { PrismaService } from '../prisma/prisma.service';
import { newReference } from './reference';

export interface EnquiryContext {
  ip?: string;
  userAgent?: string;
  source?: string;
}

const fill = (template: string, values: Record<string, string>) =>
  template.replace(/\{(\w+)\}/g, (_, key: string) => values[key] ?? '');

/**
 * Stores tour, hotel, flight and contact enquiries. Nothing here reserves or
 * charges anything: an enquiry is a request that staff answer personally.
 */
@Injectable()
export class EnquiriesService {
  private readonly logger = new Logger(EnquiriesService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly mail: MailService,
    private readonly audit: AuditService,
  ) {}

  async create(input: unknown, context: EnquiryContext): Promise<{ reference: string }> {
    // Honeypot filled in: answer like a success so the bot learns nothing,
    // but store and send nothing.
    const honeypot = (input as { website?: unknown } | null)?.website;
    if (typeof honeypot === 'string' && honeypot.length > 0) {
      this.logger.warn(`Honeypot enquiry dropped from ${context.ip ?? 'unknown'}`);
      return { reference: newReference() };
    }

    const checked = validateEnquiry(input);
    if (!checked.ok) throw new BadRequestException({ message: 'Invalid enquiry', errors: checked.errors });
    const data = checked.data;

    const tour =
      data.kind === 'TOUR'
        ? await this.prisma.tour.findFirst({ where: { slug: data.tourSlug, state: 'PUBLISHED' }, select: { id: true, title: true } })
        : null;
    if (data.kind === 'TOUR' && !tour) throw new BadRequestException({ message: 'Invalid enquiry', errors: { tourSlug: 'required' } });

    const record = await this.insert(data, tour?.id ?? null, context);
    await this.audit.record({
      action: 'enquiry.create',
      entityType: 'Enquiry',
      entityId: record.id,
      after: { reference: record.reference, kind: record.kind },
      ip: context.ip,
      userAgent: context.userAgent,
    });

    void this.sendEmails(data, record.reference, tour?.title ?? null);
    return { reference: record.reference };
  }

  /** Retries on the rare reference collision. */
  private async insert(data: AnyEnquiry, tourId: string | null, context: EnquiryContext) {
    const details = this.details(data);
    for (let attempt = 0; attempt < 5; attempt += 1) {
      try {
        return await this.prisma.enquiry.create({
          data: {
            reference: newReference(),
            kind: data.kind as EnquiryKind,
            locale: data.locale,
            fullName: data.fullName,
            email: data.email.toLowerCase(),
            phone: data.phone || null,
            country: data.country || null,
            travellers: 'travellers' in data ? data.travellers : 'guests' in data ? data.guests : 'passengers' in data ? data.passengers : null,
            travelDate: new Date(
              data.kind === 'TOUR' ? data.travelDate : data.kind === 'HOTEL' ? data.checkIn : data.kind === 'FLIGHT' ? data.departDate : Date.now(),
            ),
            message: data.message || null,
            details,
            tourId,
            source: context.source?.slice(0, 200) ?? null,
          },
        });
      } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') continue;
        throw error;
      }
    }
    throw new Error('Could not allocate an enquiry reference');
  }

  private details(data: AnyEnquiry): Prisma.InputJsonObject {
    switch (data.kind) {
      case 'TOUR':
        return { tourSlug: data.tourSlug };
      case 'HOTEL':
        return {
          destination: data.destination,
          checkIn: data.checkIn,
          checkOut: data.checkOut,
          rooms: data.rooms,
          roomPreference: data.roomPreference,
          hotelCategory: data.hotelCategory,
        };
      case 'FLIGHT':
        return { tripType: data.tripType, from: data.from, to: data.to, departDate: data.departDate, returnDate: data.returnDate, cabin: data.cabin };
      case 'CONTACT':
        return { subject: data.subject };
    }
  }

  private async sendEmails(data: AnyEnquiry, reference: string, tourTitle: string | null) {
    const text = ENQUIRY_EMAIL[data.locale] ?? ENQUIRY_EMAIL.en;
    const values = { name: data.fullName, reference, kind: text.kinds[data.kind] };
    const paragraphs = [fill(text.greeting, values), fill(text.body, values), `${text.referenceLabel}: ${reference}`, text.nextSteps, text.signoff];
    const rtl = data.locale === 'ar';
    await this.mail.send({
      to: data.email,
      subject: fill(text.subject, values),
      text: paragraphs.join('\n\n'),
      html: `<div dir="${rtl ? 'rtl' : 'ltr'}" style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#1f2a22">${paragraphs
        .map((p) => `<p>${escapeHtml(p).replace(/\n/g, '<br>')}</p>`)
        .join('')}</div>`,
    });

    // Staff notification: always in English, with every field the traveller gave.
    const site = await this.prisma.setting.findUnique({ where: { key: 'site' } });
    const contactEmail = (site?.value as { contactEmail?: string | null } | null)?.contactEmail;
    const staff = [...new Set([...this.mail.notify, ...(contactEmail ? [contactEmail] : [])])];
    if (staff.length === 0) return;
    const lines = Object.entries({ ...data, consent: undefined, website: undefined, tour: tourTitle ?? undefined })
      .filter(([, value]) => value !== undefined && value !== '')
      .map(([key, value]) => `${key}: ${String(value)}`);
    await this.mail.send({
      to: staff,
      replyTo: data.email,
      subject: `New ${data.kind.toLowerCase()} enquiry ${reference} — ${data.fullName}`,
      text: [`Reference: ${reference}`, ...lines, '', 'Open the admin dashboard → Enquiries to reply and update the status.'].join('\n'),
    });
  }
}
