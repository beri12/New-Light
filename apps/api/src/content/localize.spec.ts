import { parseLocale, resolveText } from './localize';

describe('resolveText', () => {
  const translations = {
    en: { title: 'Lalibela', summary: 'Rock churches', body: 'English body' },
    am: { title: 'ላሊበላ', summary: '' },
  };

  it('uses the requested language when the field is filled', () => {
    const { text, fallback } = resolveText(translations, 'am', ['title']);
    expect(text.title).toBe('ላሊበላ');
    expect(fallback).toBe(false);
  });

  it('borrows empty or missing fields from English and flags it', () => {
    const { text, fallback } = resolveText(translations, 'am', ['title', 'summary', 'body']);
    expect(text.summary).toBe('Rock churches');
    expect(text.body).toBe('English body');
    expect(fallback).toBe(true);
  });

  it('falls back to record columns when no translation exists', () => {
    const { text } = resolveText({}, 'fr', ['title'], { title: 'Column title' });
    expect(text.title).toBe('Column title');
  });

  it('does not flag English as a fallback of itself', () => {
    expect(resolveText(translations, 'en', ['title', 'summary']).fallback).toBe(false);
  });
});

describe('parseLocale', () => {
  it('accepts the six site languages and defaults to English', () => {
    expect(parseLocale('ar')).toBe('ar');
    expect(parseLocale(undefined)).toBe('en');
  });

  it('rejects anything else', () => {
    expect(parseLocale('xx')).toBeNull();
    expect(parseLocale(['en'])).toBeNull();
  });
});
