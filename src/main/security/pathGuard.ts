import path from 'node:path';

export class PathValidationError extends Error {
  public readonly code: string;

  constructor(message: string, code = 'PATH_OUTSIDE_WORKSPACE') {
    super(message);
    this.name = 'PathValidationError';
    this.code = code;
  }
}

/**
 * Resolves a relative or absolute candidate path and verifies it resides strictly
 * inside the authorized workspace root directory.
 */
export function resolveWorkspacePath(workspaceRoot: string, candidatePath: string): string {
  if (!workspaceRoot || typeof workspaceRoot !== 'string') {
    throw new PathValidationError('No active workspace root is configured.', 'NO_WORKSPACE');
  }
  if (!candidatePath || typeof candidatePath !== 'string') {
    throw new PathValidationError('Target path must be a non-empty string.', 'INVALID_PATH');
  }
  if (candidatePath.includes('\0') || workspaceRoot.includes('\0')) {
    throw new PathValidationError('Path contains illegal null bytes.', 'INVALID_PATH');
  }

  const normalizedRoot = path.resolve(workspaceRoot);
  const resolvedTarget = path.isAbsolute(candidatePath)
    ? path.resolve(candidatePath)
    : path.resolve(normalizedRoot, candidatePath);

  const comparableRoot =
    process.platform === 'win32' ? normalizedRoot.toLowerCase() : normalizedRoot;
  const comparableTarget =
    process.platform === 'win32' ? resolvedTarget.toLowerCase() : resolvedTarget;

  const rootWithSep = comparableRoot.endsWith(path.sep)
    ? comparableRoot
    : `${comparableRoot}${path.sep}`;

  const isInside =
    comparableTarget === comparableRoot || comparableTarget.startsWith(rootWithSep);

  if (!isInside) {
    throw new PathValidationError(
      `Access denied: "${candidatePath}" is outside the authorized workspace.`,
      'PATH_OUTSIDE_WORKSPACE',
    );
  }

  return resolvedTarget;
}
