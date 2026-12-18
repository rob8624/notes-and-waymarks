import { createFileRoute } from '@tanstack/react-router'
// import {
//   ArchiveError,
//   archiveCurrentBook,
//   assertStrapiAdmin,
// } from '#/data/archive-book.server'
import { ArchiveError, archiveCurrentBook, assertStrapiAdmin,} from '#/data/archive-book.server'

// The admin panel runs on the Strapi origin, so the browser needs CORS to call us.
// Set STRAPI_ADMIN_ORIGIN on the frontend, e.g. https://cms.notesandwaymarks.com
const allowedOrigin = () =>
  process.env.STRAPI_ADMIN_ORIGIN || 'http://localhost:1337'

const corsHeaders = () => ({
  'Access-Control-Allow-Origin': allowedOrigin(),
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Authorization, Content-Type',
  Vary: 'Origin',
})

const json = (status: number, body: Record<string, unknown>) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...corsHeaders() },
  })

export const Route = createFileRoute('/api/archive-book')({
  server: {
    handlers: {
      OPTIONS: async () => new Response(null, { status: 204, headers: corsHeaders() }),

      POST: async ({ request }) => {
        try {
          await assertStrapiAdmin(request.headers.get('Authorization'))
          const archived = await archiveCurrentBook()
          return json(200, {
            ok: true,
            message: `Archived "${archived.bookName}"`,
            archived,
          })
        } catch (err) {
          if (err instanceof ArchiveError) {
            return json(err.status, { ok: false, message: err.message })
          }
          console.error('archive-book failed', err)
          return json(500, { ok: false, message: 'Something went wrong archiving the book' })
        }
      },
    },
  },
})