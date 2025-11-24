export class MailBridgeError extends Error {
  constructor(message: string, public readonly code?: string, public readonly cause?: Error) {
    super(message);
    this.name = 'MailBridgeError';
    if (cause) {
      this.stack = `${this.stack}\nCaused by: ${cause.stack}`;
    }
  }
}

export class EmailConnectionError extends MailBridgeError {
  constructor(
    message: string,
    public readonly connectionId?: string,
    public readonly statusCode?: number,
    cause?: Error
  ) {
    super(message, 'EMAIL_CONNECTION_ERROR', cause);
    this.name = 'EmailConnectionError';
  }
}

export class OAuthError extends MailBridgeError {
  constructor(
    message: string,
    public readonly provider?: 'gmail' | 'microsoft',
    public readonly step?: 'initiate' | 'callback',
    cause?: Error
  ) {
    super(message, 'OAUTH_ERROR', cause);
    this.name = 'OAuthError';
  }
}

export class IMAPConnectionError extends MailBridgeError {
  constructor(
    message: string,
    public readonly host?: string,
    public readonly port?: number,
    cause?: Error
  ) {
    super(message, 'IMAP_CONNECTION_ERROR', cause);
    this.name = 'IMAPConnectionError';
  }
}

export class ValidationError extends MailBridgeError {
  constructor(
    message: string,
    public readonly field?: string,
    public readonly errors?: Array<{ path: string; message: string }>,
    cause?: Error
  ) {
    super(message, 'VALIDATION_ERROR', cause);
    this.name = 'ValidationError';
  }
}

export class NetworkError extends MailBridgeError {
  constructor(
    message: string,
    public readonly url?: string,
    public readonly statusCode?: number,
    cause?: Error
  ) {
    super(message, 'NETWORK_ERROR', cause);
    this.name = 'NetworkError';
  }
}

export class TimeoutError extends MailBridgeError {
  constructor(message: string, public readonly timeout?: number, cause?: Error) {
    super(message, 'TIMEOUT_ERROR', cause);
    this.name = 'TimeoutError';
  }
}

