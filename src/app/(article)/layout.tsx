import { GeistMono } from 'geist/font/mono'
import type { ReactNode } from 'react'

import '../../styles/article.css'

/** Geist Mono is only for code, so it loads here instead of on every page. */
export default function ArticleSectionLayout({ children }: { children: ReactNode }) {
  return <div className={GeistMono.variable}>{children}</div>
}
