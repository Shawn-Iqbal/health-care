import { API_CONFIG, HTTP_STATUS } from '../config/constants';

interface RetryOptions {
  maxRetries?: number;
  baseDelay?: number;
  shouldRetry?: (error: unknown) => boolean;
}

const defaultShouldRetry = (error: unknown): boolean => {
  if (typeof error === 'object' && error !== null && 'response' in error) {
    const statusCode = (error as { response?: { status?: number } }).response?.status;
    return (
      statusCode === HTTP_STATUS.TOO_MANY_REQUESTS ||
      statusCode === HTTP_STATUS.INTERNAL_SERVER_ERROR ||
      statusCode === HTTP_STATUS.BAD_GATEWAY ||
      statusCode === HTTP_STATUS.SERVICE_UNAVAILABLE
    );
  }
  return false;
};

export const retryWithBackoff = async <T>(
  fn: () => Promise<T>,
  options: RetryOptions = {}
): Promise<T> => {
  const {
    maxRetries = API_CONFIG.MAX_RETRIES,
    baseDelay = API_CONFIG.RETRY_DELAY,
    shouldRetry = defaultShouldRetry,
  } = options;

  let lastError: unknown;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;

      if (attempt === maxRetries || !shouldRetry(error)) {
        throw error;
      }

      const delay = baseDelay * Math.pow(2, attempt);

      console.warn(
        `Retry attempt ${attempt + 1}/${maxRetries} after ${delay}ms due to error:`,
        error
      );

      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }

  throw lastError;
};
