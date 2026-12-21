import { createFileRoute, Outlet, useMatches } from '@tanstack/react-router'

export const Route = createFileRoute('/archive')({
  component: ArchiveLayout,
})

function ArchiveLayout() {
  const page = useMatches({
    select: (matches) => matches[matches.length - 1]?.staticData,
  })
  
  return (
    <div className="md:pl-2 grid grid-rows-[auto_1fr] md:grid-cols-[1fr_4fr] md:grid-rows-1 h-full mt-5">
    <div className="border-b-2 md:border-r-2 md:border-b-0">
        <div className="sm:mt-4 text-2xl font-albert font-bold bg-primary p-2 w-fit text-on-primary">
          Archived {page.title}
        </div>
        <div>{page.description}</div>
      </div>

         <Outlet/>
  </div>
  )
}