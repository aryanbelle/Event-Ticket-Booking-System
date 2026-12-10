export const isDuplicateKeyError = (error: unknown): error is { code: 11_000 } => {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as { code?: unknown }).code === 11_000
  );
};
