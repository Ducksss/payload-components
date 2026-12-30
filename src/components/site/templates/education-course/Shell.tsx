import type { TemplateShellProps } from '../shells'

import { NorthfieldColophon } from './NorthfieldColophon'
import { NorthfieldHeader } from './NorthfieldHeader'
import './theme.css'

/* The page chooses a study from the prospectus. Navigation and semantics
 * remain in the surrounding shell, separate from the decorative canvas. */
export function EducationCourseShell({ activePath, children, template }: TemplateShellProps) {
  return (
    <div
      className="flex min-h-screen flex-col text-foreground antialiased"
      data-template-theme="education-course"
      data-nf-page={activePath || 'home'}
    >
      <NorthfieldHeader activePath={activePath} template={template} />

      <main className="flex-1">{children}</main>

      <NorthfieldColophon activePath={activePath} template={template} />
    </div>
  )
}
