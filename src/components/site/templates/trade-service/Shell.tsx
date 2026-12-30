import { anton } from '../shared/anton'
import type { TemplateShellProps } from '../shells'

import { HalloranFooter } from './HalloranFooter'
import { HalloranHeader } from './HalloranHeader'
import './theme.css'

export function TradeServiceShell({ activePath, children, template }: TemplateShellProps) {
  return (
    <div
      className={`${anton.variable} flex min-h-screen flex-col antialiased`}
      data-hs-page={activePath || 'home'}
      data-template-theme="trade-service"
    >
      <HalloranHeader activePath={activePath} template={template} />

      <main className="flex-1">{children}</main>

      <HalloranFooter activePath={activePath} template={template} />
    </div>
  )
}
