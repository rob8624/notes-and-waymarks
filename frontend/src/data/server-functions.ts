import { createServerFn } from '@tanstack/react-start'
import { sdk } from "./strapi-sdk"

import type { ILink, ILinkCategory, IHeaderResponse, IFooterResponse, ISiteSettingsResponse, IPostsResponse, ICategoriesResponse, IArchivedBook } from '#/types/strapi-types';



//HEADER DATA 

const getHeader = async () => {
   return sdk.single('header').find({populate: '*'}) as Promise<IHeaderResponse>;
}


export const getHeaderData = createServerFn({method:'GET'}).handler(async (): Promise<IHeaderResponse> => {
    const response = await getHeader()
    
    return response
})


//FOOTER DATA

const getFooter = async () => {
    return sdk.single('footer').find({populate: '*'}) as Promise<IFooterResponse>;
}

export const getFooterData = createServerFn({method: 'GET'}).handler(async ():Promise<IFooterResponse> => {
    const response = await getFooter()
    
    return response
})

//SITE_SETTINGS

const getSettings = async () => {
  return sdk.single('site-setting').find({
    populate: {
      momentImage: {
        populate: {
          image:true
        }
      },
      homePageBook: {
        populate: {
          image: true,
        },
      },
       latestNews: {
        populate: {
          post: { fields: ['title', 'slug', 'summary'] },
        },
      },
      seo: { populate: { shareImage: true } },
    },
  }) as Promise<ISiteSettingsResponse>
}



// NOTE: `as any` here is intentional, not a shortcut I forgot to fix.
// TanStack Start's createServerFn tries to statically verify the return
// type is JSON-serializable. @strapi/blocks-react-renderer's BlocksContent
// type (used in homePageMessage) has fields typed as Record<string, unknown>,
// which the checker can't prove is serializable — even though the actual
// runtime data from Strapi is plain JSON and totally fine.
// Real type safety is restored at the call site instead:
//   const siteSettings = (await getSiteSettings()) as ISiteSettingsResponse
export const getSiteSettings = createServerFn({method: 'GET'}).handler(async () => {
    const response = await getSettings()
    return response as any

})


//POSTS

//call that gets minimum data for post cards etc
const getPosts = async ({ page, category, order }: { page: number; category?: string; order: string }) => {
  return sdk.collection('posts').find({
    fields: ['title', 'slug', 'summary', 'pinned'],           
    populate: {
      featuredImage: { fields: ['url', 'formats', 'alternativeText'] },
      categories: { fields: ['name', 'slug'] },
      
     },
    pagination: { page, pageSize: 3 },
    sort: [`pinned:desc`, `createdAt:${order}`],
    ...(category && {
      filters: {
        categories: { slug: { $eq: category } },
      },
    }),
  }) as Promise<IPostsResponse>
}

export const getPostsData = createServerFn({ method: 'GET' })
  .validator((data: { page: number; category?: string; order: string }) => data)
  .handler(async ({ data }) => {
    const response = await getPosts(data)
    return response as any
  })


//Post Detail

const getDetail = async ({ slug }: { slug: string }) => {
  return sdk.collection('posts').find({
    filters: {
      slug: { $eq: slug },
    },
    populate: {
      featuredImage: { fields: ['url', 'formats', 'alternativeText'] },
      categories: { fields: ['name', 'slug'] },
      author: { fields: ['name', 'position'] },
      seo: { populate: { shareImage: true } },
      comments: true,
      content: {
        on: {
          'blocks.richtext': {
            fields: ['richtext'],
          },
          'blocks.image': {
            populate: {
              singleImage: {
              populate: {
              image: { fields: ['url', 'formats', 'alternativeText'] },
              settings : true,
              imageCaption: true
            },
            
            },
            },
          },
          'blocks.divider': {
            fields: ['*'],
          },
          'blocks.youtube': {
            fields: ['*'],
          },
          'blocks.code': {
            fields: ['*'],
          },
           'blocks.callout': {
            fields: ['*'],
          },
       'blocks.multiple-images': {
  populate: {
    images: {
      fields: ['url', 'formats', 'alternativeText'],
    },
  },
},

        },
      },
    },
  }) as Promise<IPostsResponse>
}

export const getPostDetail = createServerFn({method:'GET'})
.validator((data: {slug: string}) => data)
.handler(async ({ data }):Promise<IPostsResponse> => {
    const response = await getDetail(data)
    return response
} )


//CATEFORIES

const getAllCategories = async () => {
    return sdk.collection('categories').find({
        filters: {posts: { id: { $notNull: true } },}
    }) as Promise<ICategoriesResponse>
}

export const getAllCategoryData = createServerFn({method: 'GET'})

.handler(async ():Promise<ICategoriesResponse> => {
    const respose = await getAllCategories()
    return respose
})



//request to generate sitmap data

const getAllPostSlugs = async () => {
  return sdk.collection('posts').find({
    fields: ['slug', 'updatedAt'],
    filters: { publishedAt: { $notNull: true } }, // only published posts
    pagination: { pageSize: 100 }, // bump if you ever exceed 100 posts
  }) as Promise<IPostsResponse>
}

export const getAllPostSlugsData = createServerFn({ method: 'GET' }).handler(async () => {
  const response = await getAllPostSlugs()
  return response
})



const getLinks = async (): Promise<ILink[]> => {
  const res = await sdk.collection('links').find({
    populate: {
      image: true,
      link_categories: true,
    },
  })

  return res.data as unknown as ILink[]
}

export const getLinkData = createServerFn({ method: 'GET' }).handler(
  async () => {
    return await getLinks()
  },
)

export const getCategories = async (): Promise<ILinkCategory[]> => {
  const res = await sdk.collection('link-categories').find({
    populate: {
      links: { populate: ['image'] },
    },
  })
  return res.data as unknown as ILinkCategory[]
}

//ARCHIVED BOOKS

const getArchivedBooks = async (): Promise<IArchivedBook[]> => {
  const res = await sdk.collection('archived-books').find({
    populate: { image: { fields: ['url', 'formats', 'alternativeText'] } },
    sort: ['archivedAt:desc'],
    pagination: { pageSize: 100 },
  })

  return res.data as unknown as IArchivedBook[]
}

export const getArchivedBooksData = createServerFn({ method: 'GET' }).handler(
  async () => {
    return await getArchivedBooks()
  },
)