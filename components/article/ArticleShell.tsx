import Link from 'next/link'
import type { ReactNode } from 'react'

import ArticleToc from '@/components/article/ArticleToc'
import ProjectMeta from '@/components/article/ProjectMeta'
import SiteFooter from '@/components/SiteFooter'
import type { ContentEntry } from '@/lib/content'
import { PERSON_NAME } from '@/lib/site'
import { cn } from '@/lib/utils'

type ArticleShellProps = {
  entry: ContentEntry
  children: ReactNode
}

export default function ArticleShell({ entry, children }: ArticleShellProps) {
  const hasToc = entry.headings.length > 0

  return (
    <div
      className={cn(
        'article-page mx-auto pt-12 md:pt-16',
        hasToc && 'article-page--with-toc'
      )}
    >
      <header className="article-site-header flex min-h-6 items-center justify-between gap-4 text-sm leading-6">
        <Link
          href="/"
          className="font-serif font-normal text-fg0 transition-colors duration-150 hover:text-fg2"
        >
          {PERSON_NAME}
        </Link>
        <nav aria-label="Site" className="flex items-center gap-4 text-fg3">
          <Link href="/" className="transition-colors duration-150 hover:text-fg0">
            Home
          </Link>
        </nav>
      </header>

      <div className="article-layout">
        <ArticleToc headings={entry.headings} />

        <article className="article-shell">
          <header className="article-shell__header">
            {entry.draft ? <p className="article-shell__kind">Draft</p> : null}
            <h1 className="article-shell__title">{entry.title}</h1>
            <ProjectMeta entry={entry} />
          </header>

          <div className="article-shell__body">{children}</div>

          <footer className="article-shell__footer">
            <SiteFooter />
          </footer>
        </article>
      </div>
    </div>
  )
}
