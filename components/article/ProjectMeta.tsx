import { formatContentDate, type ContentEntry } from '@/lib/content'
import { cn } from '@/lib/utils'

type ProjectMetaProps = {
  entry: ContentEntry
  className?: string
}

/**
 * One quiet line under the title: the date, then any project links as words.
 * Dates live here, on the writing page, never on the homepage cards.
 */
export default function ProjectMeta({ entry, className }: ProjectMetaProps) {
  const links =
    entry.kind === 'projects'
      ? [
          entry.liveUrl ? { href: entry.liveUrl, label: 'Visit project' } : null,
          entry.repositoryUrl ? { href: entry.repositoryUrl, label: 'Source on GitHub' } : null,
        ].filter((link): link is { href: string; label: string } => link !== null)
      : []

  return (
    <p className={cn('article-project-meta', className)}>
      <time dateTime={entry.date}>{formatContentDate(entry.date)}</time>
      {links.map((link) => (
        <span key={link.href} className="article-project-meta__item">
          <span className="article-project-meta__sep" aria-hidden="true">
            ·
          </span>
          <a
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            className="article-project-meta__link"
          >
            {link.label}
            <span className="sr-only"> (opens in new tab)</span>
          </a>
        </span>
      ))}
    </p>
  )
}
