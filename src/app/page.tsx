import type { Metadata } from 'next'

import CardGridClient from '@/components/CardGridClient'
import ExternalLink from '@/components/ExternalLink'
import JsonLdScript from '@/components/JsonLdScript'
import OptimistText from '@/components/OptimistText'
import PageSearchPaletteHost from '@/components/PageSearchPaletteHost'
import SiteFooter from '@/components/SiteFooter'
import { buildCardGridItems } from '@/lib/buildCardGridItems'
import { buildHomePageJsonLd } from '@/lib/jsonLd'
import {
  DEFAULT_DESCRIPTION,
  EMPLOYER_NAME,
  HOME_INTRO_LINKS,
  HOME_PAGE_TITLE,
  OPEN_GRAPH_BASE,
  PERSON_ROLE,
  absoluteUrl,
} from '@/lib/site'

const cardGridItems = buildCardGridItems()

const canonicalUrl = absoluteUrl('/')

export const metadata: Metadata = {
  alternates: {
    canonical: '/',
    types: {
      'text/markdown': '/',
    },
  },
  openGraph: {
    ...OPEN_GRAPH_BASE,
    type: 'website',
    title: HOME_PAGE_TITLE,
    description: DEFAULT_DESCRIPTION,
    url: canonicalUrl,
  },
}

export default function HomePage() {
  return (
    <>
      <JsonLdScript
        data={buildHomePageJsonLd({
          canonicalUrl,
          description: DEFAULT_DESCRIPTION,
        })}
      />
      <div className="mx-auto max-w-4xl px-4 pt-20 text-base leading-6 min-[481px]:px-6 md:px-8 md:pt-16">
        <div className="text-pretty text-sm font-[450] leading-6 text-fg1 min-[640px]:max-w-[39rem]">
          <h1 className="mb-6 font-serif text-2xl font-normal leading-8 text-fg0">Dylan Fernandez de Lara</h1>
          <p className="mb-4">
            I am an{'\u00A0'}<OptimistText />
          </p>
          <p className="mb-4">
            Currently, I am a {PERSON_ROLE} at {EMPLOYER_NAME}.
          </p>
          <p className="mb-4">
            Previously, I did post-training at{' '}
            <ExternalLink allowWrap href={HOME_INTRO_LINKS.meta.href}>{HOME_INTRO_LINKS.meta.label}</ExternalLink> and built
            RL environments for frontier coding agents. Before that, I scaled crash infrastructure for{' '}
            <ExternalLink allowWrap href={HOME_INTRO_LINKS.aiGlasses.href}>{HOME_INTRO_LINKS.aiGlasses.label}</ExternalLink>.
          </p>

          <p className="mb-4">
            I am a Yale graduate and am currently based in New York.
          </p>

        </div>

        <CardGridClient items={cardGridItems}>
          <SiteFooter />
        </CardGridClient>
      </div>
      <PageSearchPaletteHost />
    </>
  )
}
