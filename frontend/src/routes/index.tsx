import { createFileRoute } from '@tanstack/react-router'
import { stripSearchParams } from '@tanstack/react-router'
import { Route as RootRoute } from '@/routes/__root'
import { SITE_URL } from '#/lib/utils'

import {  z } from 'zod'

//server functions
import { getAllCategoryData, getPostsData } from '#/data/server-functions'

//components
import { PostCard } from '#/components/postCard'

import { Pagination } from '#/components/pagination'
import { Category } from '#/components/category'
import { ImageOfTheMoment } from '#/components/imageOfTheMoment'
import { HomePageBook } from '#/components/homePageBook'
import { HomePageMessage } from '#/components/homePageMessage'
import { LatestNews } from '#/components/latestNews'
import type { IPostData } from '#/types/strapi-types'

const defaultValues = {
  page: 1,
  order: 'desc',
}

const searchSchema = z.object({
  category: z.string().optional(),
  page: z.coerce.number().min(1).default(defaultValues.page),
  order: z.string().optional().default(defaultValues.order),
})




export const Route = createFileRoute('/')({ 
  validateSearch: searchSchema,

   search: {
    middlewares: [stripSearchParams(defaultValues)],
  },

  loaderDeps: ({ search }) => ({
    page: search.page,
    category: search.category,
    order: search.order,
  }),
  
  loader : async ({ deps }) => {
    const [posts, categories] = await Promise.all([getPostsData({ data: deps }), getAllCategoryData()])
    
    return {posts, categories}
    
  },

  head: ({ match }) => {
    const { page, category } = match.search
    const params = new URLSearchParams()
    if (category) params.set('category', category)
    if (page > 1) params.set('page', String(page))
    const qs = params.toString()

    return {
      links: [{ rel: 'canonical', href: `${SITE_URL}/${qs ? `?${qs}` : ''}` }],
      scripts: [
      {
        type: 'application/ld+json',
        children: JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: 'Notes and Waymarks',
          alternateName: ['Notes & Waymarks'],
          url: `${SITE_URL}/`,
        }),
      },
    ],
    }
  },

  component: Home

})


function Home() {
  const { siteSettings } = RootRoute.useLoaderData()
  const data = Route.useLoaderData()
  const posts = data.posts.data
  const categories = data.categories.data
  const totalPages = data.posts.meta.pagination.pageCount
  //gives u search params of route to by used in inline JSX eg...!search.category
  const search = Route.useSearch()
  
  return (
    
      <main className='grid grid-cols-1 grid-rows-[auto_1fr] lg:grid-cols-[3fr_1fr] lg:grid-rows-1'>
        
        {/* artlices */}
        <section className='order-1 md:order-1  flex flex-col lg:flex-row gap-2 mr-5 lg:border-r-2'>
          <div className='flex lg:hidden justify-center items-center text-center sm:flex-none'>
            <div className='flex flex-col items-center pb-5'>
              <HomePageMessage data={siteSettings.homePageMessage}/>
              <LatestNews data={siteSettings.latestNews} />
            </div>
          </div>
           <div className='flex lg:hidden flex-col gap-1 pb-2'>
              
              <Category categories={categories} activeCategory={search.category} />
              
            </div>
          <div className='sm:flex-1 border-b-2 sm:border-b-0 lg:border-r-2 pr-2'>
            <h2 className='sm:mt-4 text-2xl font-albert font-bold bg-primary p-2 w-fit text-on-primary '>Articles</h2>
            <p className='font-cabin text-gray-500 italic'>{siteSettings.articleMessage}</p>
            
          </div>
          
          <div className='sm:flex-4 flex flex-col'>
            <Pagination page={search.page} totalPages={totalPages}/>
 
            <div className='flex gap-2 flex-col justify-start pt-10 h-full'>
              {posts.map((post: IPostData) => <PostCard key={posts.documentId} {...post}/>)}
              
            </div>
            <hr className='block lg:hidden mb-10'/>
            
          </div>
          
        </section>
        
        
        
        
       {/* sidebar */}
<section className='order-1 lg:order-2 flex flex-col gap-6 mb-10 lg:mb-0 sm:h-[90%]'>
  <div className='hidden lg:flex justify-center items-center text-center sm:flex-none'>
    <div className='flex flex-col items-center'>
      <HomePageMessage data={siteSettings.homePageMessage}/>
      <LatestNews data={siteSettings.latestNews} />
    </div>
  </div>
     
  <div className='order-2 md:order-1'>
    <div className='hidden lg:flex flex-col gap-1'>
      <div className='font-cabin text-sm'>Filter posts</div>
      <Category categories={categories} activeCategory={search.category} />
    </div>
  </div>

  <div className='flex gap-5 flex-col sm:items-start sm:justify-start order-1 md:order-2 lg:mt-10'>
    <div>
      <HomePageBook data={siteSettings.homePageBook} />
    </div>
    <div className='flex flex-col'>
      <ImageOfTheMoment imageOfTheMoment={siteSettings.momentImage}/>
    </div>
  </div>
</section>
        
      </main>
      
    
  )
}
