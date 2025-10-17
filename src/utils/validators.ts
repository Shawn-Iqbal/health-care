/**
 * Checks if a value is a valid number
 */
export const isValidNumber = (value: unknown): value is number => {
  return typeof value === 'number' && !isNaN(value) && isFinite(value);
};

/**
 * Checks if a value is a valid non-empty string
 */
export const isValidString = (value: unknown): value is string => {
  return typeof value === 'string' && value.trim().length > 0;
};

/**
 * Attempts to parse a numeric string to a number
 * Returns null if parsing fails or results in NaN/Infinity
 */
export const parseNumericString = (value: string): number | null => {
  if (!isValidString(value)) {
    return null;
  }

  const trimmed = value.trim();
  const parsed = Number(trimmed);

  if (isNaN(parsed) || !isFinite(parsed)) {
    return null;
  }

  return parsed;
};

/**
 * Checks if a value is considered empty (null, undefined, or empty string)
 */
export const isEmptyValue = (value: unknown): boolean => {
  return (
    value === null ||
    value === undefined ||
    (typeof value === 'string' && value.trim().length === 0)
  );
};

/**
 * Validates if a string contains only numeric characters (and optional decimal point)
 */
export const isNumericString = (value: string): boolean => {
  return /^\d+(\.\d+)?$/.test(value.trim());
};
