export const BUDGETS = ['under1000', '1000to2000', '2000to3500', 'over3500'] as const;
export type BudgetKey = (typeof BUDGETS)[number];
