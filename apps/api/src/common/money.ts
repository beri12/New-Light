import { Prisma } from '@prisma/client';

export type DecimalLike = Prisma.Decimal | number | string;

/** All money maths goes through Decimal: never floats, never cents as numbers. */
export const dec = (value: DecimalLike): Prisma.Decimal => new Prisma.Decimal(value);

export const money = (value: DecimalLike): Prisma.Decimal => dec(value).toDecimalPlaces(2);

export const sum = (...values: DecimalLike[]): Prisma.Decimal =>
  values.reduce<Prisma.Decimal>((total, value) => total.plus(dec(value)), dec(0));

export const percentOf = (value: DecimalLike, rate: DecimalLike): Prisma.Decimal =>
  money(dec(value).times(dec(rate)).dividedBy(100));

export const toMoneyString = (value: DecimalLike): string => money(value).toFixed(2);
