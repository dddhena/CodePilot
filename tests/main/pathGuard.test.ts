import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { PathValidationError, resolveWorkspacePath } from '../../src/main/security/pathGuard';

describe('resolveWorkspacePath', () => {
  const root = path.resolve('c:\\projects\\sample-app');

  it('allows relative paths strictly inside the workspace', () => {
    const resolved = resolveWorkspacePath(root, 'src/index.ts');
    expect(resolved).toBe(path.join(root, 'src', 'index.ts'));
  });

  it('allows the workspace root itself', () => {
    expect(resolveWorkspacePath(root, '.')).toBe(root);
  });

  it('rejects parent directory traversal outside workspace', () => {
    expect(() => resolveWorkspacePath(root, '../secrets.txt')).toThrow(PathValidationError);
  });

  it('rejects sibling directory prefix tricks', () => {
    const sibling = path.resolve('c:\\projects\\sample-app-evil\\key.pem');
    expect(() => resolveWorkspacePath(root, sibling)).toThrow(PathValidationError);
  });

  it('rejects null bytes and empty paths', () => {
    expect(() => resolveWorkspacePath(root, 'file\0.ts')).toThrow(PathValidationError);
    expect(() => resolveWorkspacePath(root, '')).toThrow(PathValidationError);
    expect(() => resolveWorkspacePath('', 'src/index.ts')).toThrow(PathValidationError);
  });
});
