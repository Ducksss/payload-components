import { Download, FileText } from 'lucide-react'
import React from 'react'

import type { FileDownloadBlock as FileDownloadBlockData } from '@/payload-types'

import { articleUpload } from '@/blocks/shared/articleMedia'
import { cn } from '@/utilities/ui'

type Props = FileDownloadBlockData & {
  id?: string | null
  className?: string
  disableInnerContainer?: boolean
}

function fileSize(bytes: number) {
  const units = ['B', 'KiB', 'MiB', 'GiB', 'TiB', 'PiB']
  let value = bytes
  let unit = 0
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024
    unit++
  }
  return `${Number(value.toFixed(1))} ${units[unit]}`
}

export const FileDownloadBlock: React.FC<Props> = ({
  className,
  disableInnerContainer,
  file,
  id,
  title,
}) => {
  const upload = articleUpload(file)
  if (!upload?.filename?.trim()) return null
  const { filename, filesize, url } = upload

  return (
    <div
      className={cn(
        'not-prose my-8 min-w-0 text-foreground',
        !disableInnerContainer && 'mx-auto w-full max-w-2xl',
        className,
      )}
      id={id ? `block-${id}` : undefined}
    >
      <a
        className="group flex items-center gap-4 rounded-lg border border-border bg-card p-4 text-card-foreground no-underline hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring sm:p-5"
        download={filename}
        href={url}
        rel="noopener noreferrer"
      >
        <FileText aria-hidden="true" className="size-6 shrink-0 text-muted-foreground" />
        <span className="min-w-0 flex-1">
          <span className="sr-only">Download </span>
          {title ? <span className="mb-1 block break-words font-medium">{title}</span> : null}
          <span className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-sm">
            <bdi className="break-all">{filename}</bdi>
            {typeof filesize === 'number' && Number.isSafeInteger(filesize) && filesize >= 0 ? (
              <span
                className="font-mono text-xs whitespace-nowrap text-muted-foreground"
                title={`${filesize} ${filesize === 1 ? 'byte' : 'bytes'}`}
              >
                {fileSize(filesize)}
              </span>
            ) : null}
          </span>
        </span>
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground group-hover:opacity-90">
          <Download aria-hidden="true" className="size-5" />
        </span>
      </a>
    </div>
  )
}
