import { siteSettingsSchema, testimonialSchema } from './schemas';

describe('admin schemas', () => {
  it('normalises the WhatsApp number and rejects partial numbers', () => {
    const base = { contactEmail: null, contactPhone: null, address: null, heroVideoUrl: null, heroVideoMobileUrl: null, heroPosterUrl: null, social: {} };
    expect(siteSettingsSchema.parse({ ...base, whatsappNumber: '+251 (91) 123-4567' }).whatsappNumber).toBe('+251911234567');
    expect(siteSettingsSchema.parse({ ...base, whatsappNumber: '' }).whatsappNumber).toBeNull();
    expect(siteSettingsSchema.safeParse({ ...base, whatsappNumber: '12345' }).success).toBe(false);
  });

  it('refuses javascript: and other non-https URLs', () => {
    const base = { whatsappNumber: null, contactEmail: null, contactPhone: null, address: null, heroVideoMobileUrl: null, heroPosterUrl: null, social: {} };
    expect(siteSettingsSchema.safeParse({ ...base, heroVideoUrl: 'javascript:alert(1)' }).success).toBe(false);
    expect(siteSettingsSchema.safeParse({ ...base, heroVideoUrl: '//evil.example/x.mp4' }).success).toBe(false);
    expect(siteSettingsSchema.safeParse({ ...base, heroVideoUrl: '/api/media/x.mp4' }).success).toBe(true);
  });

  it('never publishes a testimonial without consent', () => {
    const testimonial = { customerName: 'Ana', rating: 5, quote: 'A wonderful journey.', consentGiven: false, state: 'PUBLISHED' };
    expect(testimonialSchema.safeParse(testimonial).success).toBe(false);
    expect(testimonialSchema.safeParse({ ...testimonial, consentGiven: true }).success).toBe(true);
    expect(testimonialSchema.safeParse({ ...testimonial, state: 'DRAFT' }).success).toBe(true);
  });
});
