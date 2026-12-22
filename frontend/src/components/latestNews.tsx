import { Link } from '@tanstack/react-router'
import type { ILatestNews } from '#/types/strapi-types'

export function LatestNews({ data }: { data?: ILatestNews | null }) {
  if (!data) return null

  // Your own text wins; otherwise fall back to the linked post's
  const title = data.title || data.post?.title
  const summary = data.summary || data.post?.summary

  if (!title && !summary) return null

  return (
    <div
      className="relative mt-4 border-2 rounded-md p-3 pt-5 flex flex-col gap-1 w-[50%] shadow-md"
      style={{
        backgroundImage:
          'radial-gradient(color-mix(in srgb, currentColor 25%, transparent) 1px, transparent 1px)',
        backgroundSize: '12px 12px',
      }}
    >
      <h2 className="absolute -top-4 -left-3 -rotate-6 z-10">
        <span className="font-cabin text-1xl bg-primary p-2 text-on-primary shadow-lg">
          Latest
        </span>
      </h2>

      {title && <div className="font-cabin font-bold text-lg">{title}</div>}
      {summary && <p className="font-albert text-sm">{summary}</p>}

      {data.post?.slug && (
        <Link
          to="/posts/$postSlug"
          params={{ postSlug: data.post.slug }}
          className="font-albert text-sm underline w-fit"
        >
          Read more
        </Link>
      )}
    </div>
  )
}