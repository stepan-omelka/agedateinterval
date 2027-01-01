/** "1 year", "2 years", "16.5 years". */
export const years = (count: number): string => `${count} ${count === 1 ? 'year' : 'years'}`;
