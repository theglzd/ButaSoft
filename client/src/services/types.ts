import type { Illustration, Lang, PageKey } from '@butasoft/shared';

export interface Media { _id: string; kind: 'image' | 'video'; url: string; variants: { width: number; url: string }[]; width?: number; height?: number; alt: string }
export interface Category { _id: string; name: string; slug: string }
export interface ServiceCard { _id: string; title: string; slug: string; summary: string; technologies: string[]; featured: boolean }
export interface Alternate { lang: Lang; slug: string }
export interface Seo { seoTitle: string; seoDescription: string; alternates: Alternate[]; updatedAt: string; createdAt: string }
export interface ProjectCard { _id: string; title: string; slug: string; summary: string; technologies: string[]; isDemo: boolean; illustration?: Illustration | ''; year?: number; cover: Media | null; category: Category | null; order: number }
export interface Service extends ServiceCard, Seo { intro: string; value: string; capabilities: string[]; useCases: string[]; projects: ProjectCard[] }
export interface Project extends ProjectCard, Seo { description: string; challenge: string; solution: string; results?: string; client: string; url: string; gallery: Media[]; services: { _id: string; title: string; slug: string }[]; next: ProjectCard | null }
export interface PostCard { _id: string; title: string; slug: string; excerpt: string; cover: Media | null; category: Category | null; publishedAt: string; readingTime: number; featured: boolean }
export interface Post extends PostCard, Seo { body: string; authorName: string; related: PostCard[] }
export interface Testimonial { _id: string; author: string; role: string; company: string; quote: string }
export interface TeamMember { _id: string; name: string; position: string; bio: string; photo: Media | null; link: string }
export interface PageContent { key: PageKey; title: string; description: string; body: string; ogImage: Media | null }
export interface NavItem { _id: string; label: string; location: 'header' | 'footer'; type: 'page' | 'url'; page: PageKey | ''; url: string }
export interface Settings { companyName: string; legalName?: string; email?: string; phone?: string; address?: string; workingHours?: string; social: { label: string; url: string }[]; ogImage?: Media | null }
export interface Bootstrap { settings: Settings; navigation: NavItem[]; overrides: Record<string, string>; services: { _id: string; title: string; slug: string; featured: boolean }[] }
export interface Paged<T> { data: T; meta?: { page: number; limit: number; total: number; pages: number } }
