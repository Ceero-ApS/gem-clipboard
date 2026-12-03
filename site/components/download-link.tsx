'use client'

import { track } from '@vercel/analytics'
import type { ReactNode } from 'react'

export function DownloadLink({
  href,
  platform,
  location,
  className,
  children
}: {
  href: string
  platform: 'mac' | 'windows'
  location: 'hero' | 'section' | 'nav'
  className?: string
  children: ReactNode
}) {
  return (
    <a className={className} href={href} onClick={() => track('download', { platform, location })}>
      {children}
    </a>
  )
}
