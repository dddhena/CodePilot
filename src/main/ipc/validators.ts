export class IpcValidationError extends Error {
  public readonly code = 'INVALID_IPC_ARGS';

  constructor(message: string) {
    super(message);
    this.name = 'IpcValidationError';
  }
}

export function assertNoArgs(args: unknown[]): void {
  if (args.length > 0) {
    throw new IpcValidationError('This IPC endpoint does not accept arguments.');
  }
}

export function assertNonEmptyString(value: unknown, fieldName: string): string {
  if (typeof value !== 'string') {
    throw new IpcValidationError(`Expected "${fieldName}" to be a string.`);
  }
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    throw new IpcValidationError(`Expected "${fieldName}" to be a non-empty string.`);
  }
  if (trimmed.includes('\0')) {
    throw new IpcValidationError(`"${fieldName}" contains invalid null bytes.`);
  }
  if (trimmed.length > 4096) {
    throw new IpcValidationError(`"${fieldName}" exceeds maximum allowed length.`);
  }
  return trimmed;
}
