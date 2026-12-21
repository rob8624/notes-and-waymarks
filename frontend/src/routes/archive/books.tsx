import { createFileRoute } from '@tanstack/react-router'
import { getArchivedBooksData} from '#/data/server-functions'
import type { IArchivedBook } from '#/types/strapi-types'
import { formatDate, isSafeUrl } from '#/lib/utils'


export const Route = createFileRoute('/archive/books')({
staticData: { title: 'Books', description: 'books we have featured' },    
loader: () => {
 return getArchivedBooksData()
},

  component: RouteComponent,
})


function BookCard({ book }: { book: IArchivedBook }) {
  const image = book.image?.[0]   // first (and only) image
  const imageUrl =
    image?.formats?.medium?.url ??
    image?.formats?.small?.url ??
    image?.url


   const ratingLabels: Record<string, number> = {
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10
    }

const stars = book.rating ? ratingLabels[book.rating] : null


  return (
    <>
    <div className="flex gap-10 w-[90%] lg:w-[70%] text-on-primary bg-primary p-5 shadow-2xl">
      {imageUrl && (
        <img
          src={imageUrl}
          alt={image?.alternativeText ?? book.bookName}
          className="h-40 border-2"
        />
      )}
      <div className='flex-col flex gap-5 w-full'>
        <div>
            <div className="font-cabin font-bold text-lg">{book.bookName}</div>
            {book.author && <div className="font-albert text-gray-500">by {book.author}</div>}
            {book.summary}
        </div>
        <div className="flex-col p-1 border-t ">
           
           <time dateTime={book.archivedAt} className="font-albert text-sm  w-fill">
                Archived on {formatDate(book.archivedAt)}
                </time>
           <div><span className='font-bold'>Star rating</span> {stars ? '★'.repeat(stars) + '☆'.repeat(10 - stars): 'not reviewed'}</div>
           {isSafeUrl(book.reviewUrl) && (
  <a href={book.reviewUrl!} target="_blank" rel="noreferrer noopener" className="underline font-cabin">
    Read the review
  </a>
)}
        </div>
      </div>
      
    </div>
    <div className='border-b-2 p-4 w-full'></div>
    </>
    
  )
}

function RouteComponent() {
  const books = Route.useLoaderData()

  return (
    <div className="flex flex-col gap-6  items-center w-full pt-10">
       
      {books.map((book) => (
        <BookCard key={book.documentId} book={book} />
      ))}
    </div>
  )
}

