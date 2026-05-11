export function normalizeToISODate(raw: string) {
  if (!raw) return '';

  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    return raw;
  }

  const parsed = new Date(raw);
  if (!Number.isNaN(parsed.getTime())) {
    return parsed.toISOString().slice(0, 10);
  }

  const legacy = raw.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})$/);
  if (legacy) {
    const dd = legacy[1].padStart(2, '0');
    const mm = legacy[2].padStart(2, '0');
    let yyyy = legacy[3];
    if (yyyy.length === 2) {
      yyyy = Number(yyyy) > 68 ? `19${yyyy}` : `20${yyyy}`;
    }
    return `${yyyy}-${mm}-${dd}`;
  }

  return '';
}
