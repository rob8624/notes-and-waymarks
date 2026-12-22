// STRAPI DATA TYPES

import { type BlocksContent } from '@strapi/blocks-react-renderer';
import type { DynamicZoneBlock } from './block-types';
import type { seoType } from './seo-types';

interface IStrapiFocalPoint {
  x: number
  y: number
}

interface IStrapiMediaFormat {
  ext: string
  url: string
  hash: string
  mime: string
  name: string
  path: string | null
  size: number
  width: number
  height: number
  sizeInBytes: number
  provider_metadata: {
    public_id: string
    resource_type: string
  }
}

interface IStrapiMediaFormats {
  large?: IStrapiMediaFormat
  medium?: IStrapiMediaFormat
  small?: IStrapiMediaFormat
  thumbnail?: IStrapiMediaFormat
}

export interface IStrapiMedia {
  id: number
  documentId: string
  name: string
  alternativeText: string | undefined
  caption: string | null
  focalPoint: IStrapiFocalPoint | null
  width: number
  height: number
  formats: IStrapiMediaFormats | null
  hash: string
  ext: string
  mime: string
  size: number
  url: string
  previewUrl: string | null
  provider: string
  provider_metadata: {
    public_id: string
    resource_type: string
  }
  createdAt: string
  updatedAt: string
  publishedAt: string
}

export interface IStrapiBaseEntity {
  id: number
  documentId: string
  createdAt: string
  updatedAt: string
  publishedAt: string
}

interface IMenuItem {
  id: number
  label: string
  url: '/' |'/links'
}

interface IHeaderData extends IStrapiBaseEntity {
  heading: string
  logo: IStrapiMedia
  menu: IMenuItem[]
}

interface IFooterData extends IStrapiBaseEntity {
  message: string
}

export interface IHomePageBook extends IStrapiBaseEntity {
  bookName : string
  author: string
  summary: string
  image: IStrapiMedia
  visible: boolean
  
}

export interface IImageOfTheMoment {
  id: number
  image: IStrapiMedia
  visible: boolean
  caption: string
}

export interface ILatestNews {
  id: number
  title?: string | null
  summary?: string | null
  post?: Pick<IPostData, 'title' | 'slug' | 'summary'> | null
}

export interface ISiteSettingsData extends IStrapiBaseEntity {
  articleMessage: string
  momentImage: IImageOfTheMoment
  homePageBook: IHomePageBook
  homePageMessage : BlocksContent
  latestNews?: ILatestNews | null
  seo?: seoType
  
}

export interface ICategoriesData extends IStrapiBaseEntity {
  name: string
  slug: string
}

export interface IPostData extends IStrapiBaseEntity {
  title: string
  slug: string
  featuredImage: IStrapiMedia
  categories: ICategoriesData[]
  summary: string
  author: IAuthorData | null
  content: DynamicZoneBlock[]
  seo: seoType
  pinned: boolean
  comments: Array<IComment>
  commentsEnabled: boolean
}


export interface IAuthorData extends IStrapiBaseEntity {
  name: string,
  position: string,
  image: IStrapiMedia

}

// API RESPONSE TYPES

// Wrapper for Strapi "single type" responses (Header, Footer, Site Settings)
// data is a single object, meta is always empty
interface IStrapiSingleResponse<T> {
  data: T
  meta: Record<string, never>
}

// Pagination shape Strapi returns on every "collection type" response
interface IStrapiPaginationMeta {
  pagination: {
    page: number
    pageSize: number
    pageCount: number
    total: number
  }
}


export interface IImageSettings  {
  imageSize: 'small' | 'medium' | 'large'
  imageBorder: boolean
  roundedBorder: boolean
  grayscale: boolean
}

export interface IImageCaption {
  caption: string
  position: 'top' |'bottom' | 'left' | 'right'
}


export interface ILinkCategory {
  id: number,
  documentId: number
  category: string
  links: Array<ILink>
  
}


export interface ILink {
  label: string
  documentId: number
  url: string
  description? : string
  image? : IStrapiMedia
  link_categories? : Array<ILinkCategory>
  createdAt: string
  publishedAt: string

}


export interface IComment extends IStrapiBaseEntity {
  author: string
  email: string
  content: string
 
  visible: boolean
}


export interface IArchivedBook {
  id: number
  documentId: string
  bookName: string
  author?: string | null
  summary?: string | null
  image?: IStrapiMedia[] | null 
  archivedAt: string
  createdAt: string
  updatedAt: string
  rating?: string | null
  reviewUrl: string | null
}


// Wrapper for Strapi "collection type" responses (Posts, Categories)
// data is an array, meta contains real pagination info
interface IStrapiCollectionResponse<T> {
  data: T[]
  meta: IStrapiPaginationMeta
}

export type IHeaderResponse = IStrapiSingleResponse<IHeaderData>
export type IFooterResponse = IStrapiSingleResponse<IFooterData>
export type ISiteSettingsResponse = IStrapiSingleResponse<ISiteSettingsData>
export type IPostsResponse = IStrapiCollectionResponse<IPostData>
export type ICategoriesResponse = IStrapiCollectionResponse<ICategoriesData>