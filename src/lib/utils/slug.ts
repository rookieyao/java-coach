const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function slugify(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");
}

export function isSlug(value: string): boolean {
  return SLUG_PATTERN.test(value);
}

export function ensureSlug(value: string): string {
  const slug = slugify(value);

  if (!slug || !isSlug(slug)) {
    throw new Error(`Unable to create slug from value: ${value}`);
  }

  return slug;
}
