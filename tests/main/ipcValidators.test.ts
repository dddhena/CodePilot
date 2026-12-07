import { describe, expect, it } from 'vitest';
import {
  ALLOWED_EVENT_CHANNELS,
  ALLOWED_INVOKE_CHANNELS,
  IPC_CHANNELS,
} from '../../src/shared/ipc';
import {
  IpcValidationError,
  assertNoArgs,
  assertNonEmptyString,
} from '../../src/main/ipc/validators';

describe('IPC validators and channel allowlists', () => {
  it('accepts zero arguments when assertNoArgs is called', () => {
    expect(() => assertNoArgs([])).not.toThrow();
  });

  it('rejects unexpected arguments when assertNoArgs is called', () => {
    expect(() => assertNoArgs(['extra'])).toThrow(IpcValidationError);
  });

  it('validates non-empty strings and rejects invalid inputs', () => {
    expect(assertNonEmptyString('  C:\\repo  ', 'workspacePath')).toBe('C:\\repo');
    expect(() => assertNonEmptyString('', 'workspacePath')).toThrow(IpcValidationError);
    expect(() => assertNonEmptyString(123, 'workspacePath')).toThrow(IpcValidationError);
    expect(() => assertNonEmptyString('bad\0path', 'workspacePath')).toThrow(IpcValidationError);
  });

  it('registers all invoke and event channels in allowlists', () => {
    expect(ALLOWED_INVOKE_CHANNELS.has(IPC_CHANNELS.APP_GET_INFO)).toBe(true);
    expect(ALLOWED_INVOKE_CHANNELS.has(IPC_CHANNELS.WORKSPACE_SELECT_FOLDER)).toBe(true);
    expect(ALLOWED_EVENT_CHANNELS.has(IPC_CHANNELS.WINDOW_STATE_CHANGED)).toBe(true);
    expect(ALLOWED_INVOKE_CHANNELS.has('shell:exec')).toBe(false);
  });
});
