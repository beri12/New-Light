import { BadRequestException, Injectable } from '@nestjs/common';
import { newsletterSchema } from '@selam/content/enquiry';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class NewsletterService {
  constructor(private readonly prisma: PrismaService) {}

  /** Idempotent: subscribing twice is fine and reveals nothing about the address. */
  async subscribe(input: unknown): Promise<{ ok: true }> {
    const parsed = newsletterSchema.safeParse(input);
    if (!parsed.success) throw new BadRequestException({ message: 'Invalid email', errors: { email: 'email' } });
    const { email, locale, source } = parsed.data;
    await this.prisma.newsletterSubscriber.upsert({
      where: { email: email.toLowerCase() },
      create: { email: email.toLowerCase(), locale, source: source ?? 'footer' },
      update: { unsubscribedAt: null, locale },
    });
    return { ok: true };
  }
}
