import { getLogger } from './logger.js';

const log = getLogger();

export interface RetryOptions {
  retries?: number;
  delay?: number;
  factor?: number;
  maxDelay?: number;
  onRetry?: (error: Error, attempt: number, delay: number) => void;
}

export async function retry<T>(
  fn: () => Promise<T>,
  options: RetryOptions = {}
): Promise<T> {
  const { retries = 3, delay = 1000, factor = 2, maxDelay = 10000, onRetry } = options;
  let attempt = 0;
  let currentDelay = delay;

  while (attempt <= retries) {
    try {
      return await fn();
    } catch (error) {
      attempt++;
      if (attempt > retries) {
        log.error(`Retry failed after ${retries} attempts`, { error });
        throw error;
      }

      const err = error instanceof Error ? error : new Error(String(error));
      log.warn(`Attempt ${attempt}/${retries} failed. Retrying in ${currentDelay}ms...`, {
        error: err.message,
      });

      if (onRetry) {
        onRetry(err, attempt, currentDelay);
      }

      await new Promise((resolve) => setTimeout(resolve, currentDelay));
      currentDelay = Math.min(currentDelay * factor, maxDelay);
    }
  }

  throw new Error('Retry logic failed to complete or throw an error.');
}

