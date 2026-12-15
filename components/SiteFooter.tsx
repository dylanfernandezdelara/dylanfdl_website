import { Fragment } from 'react'

import ThemeToggle from '@/components/ThemeToggle'
import { CONTACT_LINK_STYLES, SECONDARY_LINK_SEPARATOR } from '@/lib/linkStyles'
import { CONTACT_LINKS } from '@/lib/site'

/** Hairline, contact links and the theme toggle: the same footer on every page. */
export default function SiteFooter() {
  return (
    <>
      <hr className="mb-4 mt-8 w-full border-0 border-t border-bg3 md:mb-6" />

      <div className="flex w-full items-center justify-between gap-4">
        <div className="flex max-w-reading flex-wrap items-center gap-2 text-sm leading-6">
          {CONTACT_LINKS.map((link, index) => (
            <Fragment key={link.href}>
              {index > 0 && (
                <span className={SECONDARY_LINK_SEPARATOR} aria-hidden="true">
                  ·
                </span>
              )}
              <a className={CONTACT_LINK_STYLES} href={link.href}>
                {link.label}
              </a>
            </Fragment>
          ))}
        </div>
        <ThemeToggle />
      </div>
    </>
  )
}
