import ExternalLink from '@/components/ExternalLink'
import GitHubIcon from '@/components/icons/GitHubIcon'
import type { ContentEntry } from '@/lib/content'
import { cn } from '@/lib/utils'

type ProjectMetaProps = {
  entry: ContentEntry
  className?: string
}

export default function ProjectMeta({ entry, className }: ProjectMetaProps) {
  if (entry.kind !== 'projects' || (!entry.liveUrl && !entry.repositoryUrl)) {
    return null
  }

  return (
    <div className={cn('article-project-meta', className)}>
      <div className="article-project-meta__actions">
        {entry.liveUrl ? (
          <ExternalLink href={entry.liveUrl} className="article-project-meta__cta">
            Visit project
          </ExternalLink>
        ) : null}
        {entry.repositoryUrl ? (
          <a
            href={entry.repositoryUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Source code on GitHub (opens in new tab)"
            title="Source code on GitHub"
            className="inline-flex items-center text-fg3 transition-colors duration-150 hover:text-fg0"
          >
            <GitHubIcon className="size-5" />
          </a>
        ) : null}
      </div>
    </div>
  )
}
