import type { Metadata } from 'next'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { getPayload } from 'payload'
import config from '@payload-config'
import { RootPage, generatePageMetadata } from '@payloadcms/next/views'
import { StartCMS } from '@/components/Dashboard'
import '../../sandbox.css'
import { importMap } from '../importMap'

type Args = {
  params: Promise<{ segments: string[] }>
  searchParams: Promise<Record<string, string | string[]>>
}

export const generateMetadata = ({ params, searchParams }: Args): Promise<Metadata> =>
  generatePageMetadata({ config, params, searchParams })

export default async function Admin({ params, searchParams }: Args) {
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: await headers() })
  if (!user) return <StartCMS />
  const { segments } = await params
  if (segments?.[0] === 'account') redirect('/?session=1')
  if (
    segments?.length &&
    (segments[0] !== 'collections' ||
      !['pages', 'posts', 'categories', 'media'].includes(segments[1]))
  )
    redirect('/admin')
  return RootPage({ config, params, searchParams, importMap })
}
