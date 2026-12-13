export const isValidDateRange = (from: string, to: string): boolean =>
  !from || !to || from <= to;
