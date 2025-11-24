# Changelog

All notable changes to this project will be documented in this file.

## [1.1.0] - 2024-11-24

### Added
- Custom error classes (`EmailConnectionError`, `OAuthError`, `IMAPConnectionError`, `NetworkError`, `TimeoutError`, `ValidationError`)
- Request validation with Zod schemas for all inputs
- Configurable timeout for API requests (default: 30s)
- Retry logic with exponential backoff for failed requests
- Debug mode and configurable logging (`setDebugMode`, `setCustomLogger`)
- Improved service layer with better error handling
- Enhanced hooks with error recovery and configurable options
- Request/response interceptors support
- AbortController support for cancelable requests
- Type guards and validation utilities

### Improved
- Better error messages with error codes and context
- Service layer now accepts configuration options
- Hooks now use EmailConnectionService for consistency
- Better TypeScript types and exports

### Fixed
- Fixed linting errors (empty interfaces)
- Fixed type safety issues
- Improved error handling throughout

## [1.0.0] - 2024-11-24

### Added
- Initial release
- Email connection management with OAuth, IMAP, forwarding, and webhook support
- React UI components built with shadcn/ui
- Custom hooks for connection management
- EmailConnectionService for API interactions

