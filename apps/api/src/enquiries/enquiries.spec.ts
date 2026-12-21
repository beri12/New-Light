import { validateEnquiry } from '@selam/content/enquiry';
import { newReference } from './reference';

const inDays = (days: number) => new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10);

describe('newReference', () => {
  it('is short, prefixed and free of ambiguous characters', () => {
    for (let i = 0; i < 200; i += 1) expect(newReference()).toMatch(/^SV-[2-9A-HJKMNP-Z]{6}$/);
  });
});

describe('validateEnquiry', () => {
  const tour = {
    kind: 'TOUR',
    locale: 'am',
    fullName: 'Test Traveller',
    email: 'traveller@example.com',
    tourSlug: 'simien-mountains-trek',
    travellers: '2',
    travelDate: inDays(30),
    consent: true,
  };

  it('accepts a valid tour enquiry and coerces numbers', () => {
    const result = validateEnquiry(tour);
    expect(result.ok).toBe(true);
    if (result.ok && result.data.kind === 'TOUR') expect(result.data.travellers).toBe(2);
  });

  it('returns i18n keys for errors, never library messages', () => {
    const result = validateEnquiry({ kind: 'HOTEL', email: 'nope', consent: false });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      const allowed = ['required', 'email', 'phone', 'tooLong', 'min', 'max', 'dateFuture', 'dateOrder', 'consent'];
      for (const message of Object.values(result.errors)) expect(allowed).toContain(message);
      expect(result.errors.email).toBe('email');
      expect(result.errors.consent).toBe('consent');
    }
  });

  it('rejects dates in the past and check-out before check-in', () => {
    expect(validateEnquiry({ ...tour, travelDate: inDays(-2) })).toMatchObject({ ok: false, errors: { travelDate: 'dateFuture' } });
    const hotel = {
      ...tour,
      kind: 'HOTEL',
      destination: 'Lalibela',
      checkIn: inDays(10),
      checkOut: inDays(8),
      guests: 2,
      rooms: 1,
    };
    expect(validateEnquiry(hotel)).toMatchObject({ ok: false, errors: { checkOut: 'dateOrder' } });
  });

  it('requires a return date only for return flights', () => {
    const flight = { ...tour, kind: 'FLIGHT', from: 'Madrid', to: 'Addis Ababa', departDate: inDays(20), passengers: 1 };
    expect(validateEnquiry({ ...flight, tripType: 'return' })).toMatchObject({ ok: false, errors: { returnDate: 'required' } });
    expect(validateEnquiry({ ...flight, tripType: 'oneWay' }).ok).toBe(true);
  });

  it('rejects an unknown kind', () => {
    expect(validateEnquiry({ kind: 'CRUISE' })).toEqual({ ok: false, errors: { kind: 'required' } });
  });
});
