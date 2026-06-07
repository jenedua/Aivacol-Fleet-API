interface SqlServerError {
  number?: number;
  code?: string;
}

export function isUniqueConstraintError(error: unknown): boolean {
  if (!error || typeof error !== 'object') {
    return false;
  }

  const sqlError = error as SqlServerError;
  return sqlError.number === 2601 || sqlError.number === 2627 || sqlError.code === 'EREQUEST';
}
