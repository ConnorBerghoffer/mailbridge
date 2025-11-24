export interface Logger {
  debug: (...args: unknown[]) => void;
  info: (...args: unknown[]) => void;
  warn: (...args: unknown[]) => void;
  error: (...args: unknown[]) => void;
}

let debugMode = false;
let customLogger: Logger | null = null;

export function setDebugMode(enabled: boolean): void {
  debugMode = enabled;
}

export function setCustomLogger(logger: Logger | null): void {
  customLogger = logger;
}

export function getLogger(): Logger {
  if (customLogger) {
    return customLogger;
  }

  return {
    debug: (...args: unknown[]) => {
      if (debugMode) {
        console.debug('[MailBridge:DEBUG]', ...args);
      }
    },
    info: (...args: unknown[]) => {
      console.info('[MailBridge:INFO]', ...args);
    },
    warn: (...args: unknown[]) => {
      console.warn('[MailBridge:WARN]', ...args);
    },
    error: (...args: unknown[]) => {
      console.error('[MailBridge:ERROR]', ...args);
    },
  };
}

