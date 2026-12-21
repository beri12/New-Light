import { Global, Injectable, Logger, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createTransport, type Transporter } from 'nodemailer';
import type { AppConfig } from '../config/configuration';

export interface MailMessage {
  to: string | string[];
  subject: string;
  text: string;
  html?: string;
  replyTo?: string;
}

/**
 * Sends email over SMTP. Without SMTP_HOST (local development) messages are
 * logged instead, so enquiries still work end to end. Sending never throws:
 * a failed email must not lose the enquiry that triggered it.
 */
@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private readonly transport: Transporter | null;
  private readonly from: string;
  readonly notify: string[];

  constructor(config: ConfigService) {
    const mail = config.get<AppConfig['mail']>('mail')!;
    this.from = mail.from;
    this.notify = mail.notify;
    this.transport = mail.host
      ? createTransport({
          host: mail.host,
          port: mail.port,
          secure: mail.secure,
          auth: mail.user ? { user: mail.user, pass: mail.password } : undefined,
        })
      : null;
  }

  async send(message: MailMessage): Promise<boolean> {
    const to = Array.isArray(message.to) ? message.to.filter(Boolean) : [message.to];
    if (to.length === 0) return false;
    if (!this.transport) {
      this.logger.log(`[mail not configured] to=${to.join(',')} subject="${message.subject}"`);
      return false;
    }
    try {
      await this.transport.sendMail({ from: this.from, ...message, to });
      return true;
    } catch (error) {
      this.logger.error(`Email to ${to.join(',')} failed: ${(error as Error).message}`);
      return false;
    }
  }
}

@Global()
@Module({ providers: [MailService], exports: [MailService] })
export class MailModule {}

/** Escapes text for inclusion in an HTML email. */
export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]!);
}
