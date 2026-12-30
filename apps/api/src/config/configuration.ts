/**
 * Central configuration. Every value comes from the environment, with a safe
 * default where one exists. Secrets never have defaults: a missing secret
 * disables the feature that needs it rather than silently running insecurely.
 */
export interface AppConfig {
  nodeEnv: string;
  port: number;
  globalPrefix: string;
  apiPublicUrl: string;
  webPublicUrl: string;
  corsOrigins: string[];
  jwt: {
    accessSecret: string;
    accessTtl: string;
    refreshSecret: string;
    refreshTtl: string;
    saltRounds: number;
  };
  throttle: { ttl: number; limit: number };
  redis: { host: string; port: number; password?: string };
  payments: {
    enabledProviders: string[];
    stripe: { secretKey?: string; webhookSecret?: string };
    paypal: { clientId?: string; clientSecret?: string; webhookId?: string; apiBase: string };
    chapa: { secretKey?: string; webhookSecret?: string; apiBase: string };
    telebirr: {
      appId?: string;
      appKey?: string;
      shortCode?: string;
      publicKey?: string;
      apiBase?: string;
    };
  };
  ai: { enabled: boolean; apiKey?: string; model: string };
  storage: {
    endpoint: string;
    region: string;
    bucket: string;
    accessKeyId?: string;
    secretAccessKey?: string;
    publicBaseUrl: string;
  };
  /** Outgoing email. Without SMTP_HOST, messages are written to the log instead of sent. */
  mail: { host?: string; port: number; secure: boolean; user?: string; password?: string; from: string; notify: string[] };
  /** Local media library: files are written here and served under /api/media. */
  uploads: { dir: string; maxImageBytes: number; maxVideoBytes: number };
}

const toInt = (value: string | undefined, fallback: number): number => {
  const parsed = Number.parseInt(value ?? '', 10);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const toList = (value: string | undefined): string[] =>
  (value ?? '')
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean);

export default (): AppConfig => ({
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: toInt(process.env.API_PORT ?? process.env.PORT, 4000),
  globalPrefix: process.env.API_GLOBAL_PREFIX ?? 'api',
  apiPublicUrl: process.env.API_PUBLIC_URL ?? 'http://localhost:4000',
  webPublicUrl: process.env.WEB_PUBLIC_URL ?? 'http://localhost:3000',
  corsOrigins: toList(process.env.CORS_ORIGINS).length
    ? toList(process.env.CORS_ORIGINS)
    : [(process.env.WEB_PUBLIC_URL ?? 'http://localhost:3000').replace(/\/$/, '')],
  jwt: {
    accessSecret: process.env.JWT_ACCESS_SECRET ?? '',
    accessTtl: process.env.JWT_ACCESS_TTL ?? '15m',
    refreshSecret: process.env.JWT_REFRESH_SECRET ?? '',
    refreshTtl: process.env.JWT_REFRESH_TTL ?? '30d',
    saltRounds: toInt(process.env.PASSWORD_SALT_ROUNDS, 12),
  },
  throttle: {
    ttl: toInt(process.env.THROTTLE_TTL, 60),
    limit: toInt(process.env.THROTTLE_LIMIT, 120),
  },
  redis: {
    host: process.env.REDIS_HOST ?? 'localhost',
    port: toInt(process.env.REDIS_PORT, 6379),
    password: process.env.REDIS_PASSWORD || undefined,
  },
  payments: {
    enabledProviders: toList(process.env.PAYMENTS_ENABLED_PROVIDERS),
    stripe: {
      secretKey: process.env.STRIPE_SECRET_KEY || undefined,
      webhookSecret: process.env.STRIPE_WEBHOOK_SECRET || undefined,
    },
    paypal: {
      clientId: process.env.PAYPAL_CLIENT_ID || undefined,
      clientSecret: process.env.PAYPAL_CLIENT_SECRET || undefined,
      webhookId: process.env.PAYPAL_WEBHOOK_ID || undefined,
      apiBase: process.env.PAYPAL_API_BASE ?? 'https://api-m.sandbox.paypal.com',
    },
    chapa: {
      secretKey: process.env.CHAPA_SECRET_KEY || undefined,
      webhookSecret: process.env.CHAPA_WEBHOOK_SECRET || undefined,
      apiBase: process.env.CHAPA_API_BASE ?? 'https://api.chapa.co/v1',
    },
    telebirr: {
      appId: process.env.TELEBIRR_APP_ID || undefined,
      appKey: process.env.TELEBIRR_APP_KEY || undefined,
      shortCode: process.env.TELEBIRR_SHORT_CODE || undefined,
      publicKey: process.env.TELEBIRR_PUBLIC_KEY || undefined,
      apiBase: process.env.TELEBIRR_API_BASE || undefined,
    },
  },
  ai: {
    enabled: process.env.AI_ASSISTANT_ENABLED === 'true' && Boolean(process.env.OPENAI_API_KEY),
    apiKey: process.env.OPENAI_API_KEY || undefined,
    model: process.env.OPENAI_MODEL ?? 'gpt-4o-mini',
  },
  storage: {
    endpoint: process.env.S3_ENDPOINT ?? 'http://localhost:9000',
    region: process.env.S3_REGION ?? 'us-east-1',
    bucket: process.env.S3_BUCKET ?? 'selam-media',
    accessKeyId: process.env.S3_ACCESS_KEY_ID || undefined,
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || undefined,
    publicBaseUrl: process.env.S3_PUBLIC_BASE_URL ?? 'http://localhost:9000/selam-media',
  },
  mail: {
    host: process.env.SMTP_HOST || undefined,
    port: toInt(process.env.SMTP_PORT, 587),
    secure: process.env.SMTP_SECURE === 'true',
    user: process.env.SMTP_USER || undefined,
    password: process.env.SMTP_PASSWORD || undefined,
    from: process.env.MAIL_FROM ?? 'New Light Tour and Travel <no-reply@localhost>',
    notify: toList(process.env.ENQUIRY_NOTIFY_EMAILS),
  },
  uploads: {
    dir: process.env.UPLOAD_DIR ?? 'uploads',
    maxImageBytes: toInt(process.env.UPLOAD_MAX_IMAGE_MB, 12) * 1024 * 1024,
    maxVideoBytes: toInt(process.env.UPLOAD_MAX_VIDEO_MB, 80) * 1024 * 1024,
  },
});
