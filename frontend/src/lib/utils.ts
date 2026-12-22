/**
 * Returns the Strapi base URL.
 * Reads from VITE_STRAPI_URL environment variable.
 * Falls back to http://localhost:1337 for local development.
 */
export function getStrapiURL() : string {
  return import.meta.env.VITE_STRAPI_URL || "http://localhost:1337";
}


export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })
}


export const isSafeUrl = (value?: string | null): boolean => {
  if (!value) return false
  try {
    const { protocol } = new URL(value)
    return protocol === 'http:' || protocol === 'https:'
  } catch {
    return false
  }
}

export const SITE_URL = 'https://www.notesandwaymarks.com'