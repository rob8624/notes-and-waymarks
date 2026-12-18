/**
 * Server-only business logic for archiving the "book of the moment".
 * The `.server.ts` suffix makes TanStack Start fail the build if this ever
 * gets imported into client code (it uses a secret API token).
 */
import { strapi } from '@strapi/client'
import type { IHomePageBook } from '#/types/strapi-types'

const STRAPI_URL = (
  process.env.STRAPI_URL ||
  import.meta.env.VITE_STRAPI_URL ||
  'http://localhost:1337'
).replace(/\/$/, '')

/** Strapi client with write access. Never expose this token to the browser. */
function getAdminSdk() {
  const token = process.env.STRAPI_API_TOKEN
  if (!token) {
    throw new ArchiveError(500, 'STRAPI_API_TOKEN is not set on the frontend server')
  }
  return strapi({ baseURL: `${STRAPI_URL}/api`, auth: token })
}

export class ArchiveError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

/**
 * Confirms the bearer token belongs to a real, active Strapi admin user by
 * asking Strapi itself. No shared secret lives in the admin browser bundle.
 */
export async function assertStrapiAdmin(authHeader: string | null) {
  if (!authHeader?.startsWith('Bearer ')) {
    throw new ArchiveError(401, 'Missing admin token')
  }
  const res = await fetch(`${STRAPI_URL}/admin/users/me`, {
    headers: { Authorization: authHeader },
  })
  if (!res.ok) throw new ArchiveError(401, 'Not authorised')
  const body = (await res.json()) as { data?: { isActive?: boolean } }
  if (!body.data || body.data.isActive === false) {
    throw new ArchiveError(403, 'Not authorised')
  }
}

type SiteSettingBook = { homePageBook?: IHomePageBook | null }

/** Reads the live book. Uses the published version, falling back to the draft. */
async function getCurrentBook(sdk: ReturnType<typeof getAdminSdk>) {
  const populate = { homePageBook: { populate: { image: true } } }
  for (const status of ['published', 'draft'] as const) {
    const res = await sdk.single('site-setting').find({ status, populate })
    const book = (res.data as unknown as SiteSettingBook | undefined)?.homePageBook
    if (book?.bookName) return book
  }
  return null
}

export async function archiveCurrentBook() {
  const sdk = getAdminSdk()

  const book = await getCurrentBook(sdk)
  if (!book) {
    throw new ArchiveError(400, 'There is no book of the moment to archive')
  }

  // Don't archive the same book twice (e.g. a double click).
  const existing = await sdk.collection('archived-books').find({
    filters: {
      bookName: { $eq: book.bookName },
      ...(book.author ? { author: { $eq: book.author } } : {}),
    },
    pagination: { pageSize: 1 },
    fields: ['bookName'],
  })
  if (existing.data.length > 0) {
    throw new ArchiveError(409, `"${book.bookName}" is already archived`)
  }

  await sdk.collection('archived-books').create({
    bookName: book.bookName,
    author: book.author ?? null,
    summary: book.summary ?? null,
    image: book.image?.id ?? null,
    archivedAt: new Date().toISOString(),
  })

  return { bookName: book.bookName, author: book.author }
}