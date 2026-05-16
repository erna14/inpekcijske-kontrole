export const buildListParams = (
  query?: Record<string, unknown>,
): Record<string, string | number | boolean> => {
  const params: Record<string, string | number | boolean> = {};
  if (!query) {
    return params;
  }
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null) {
      continue;
    }
    if (typeof value === 'string') {
      const trimmed = value.trim();
      if (trimmed === '') {
        continue;
      }
      params[key] = trimmed;
    } else if (typeof value === 'number' || typeof value === 'boolean') {
      params[key] = value;
    }
  }
  return params;
};
