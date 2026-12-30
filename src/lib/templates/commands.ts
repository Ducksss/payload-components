export const templateSiteArchiveHref = (slug: string) => `/sites/${slug}.zip`

/** Full projects use a fresh directory. Only the operator runs the seed. */
export function templateSiteCommands(slug: string) {
  const create = `npx payload-components create-site ${slug}`
  return {
    create,
    plan: `${create} --dry-run`,
    start: `cd ${slug} && pnpm install && pnpm seed && pnpm dev`,
  }
}

export const templateBlockSetCommand = (slug: string) =>
  `npx payload-components add-template ${slug}`

/** Keep the interactive inspector, Markdown and agent responses in sync. */
export function templateCommands(slug: string, page: string, block: string) {
  const all = templateBlockSetCommand(slug)
  const selected = `${all} --page ${page || 'home'}`
  return {
    one: `npx payload-components add ${block}`,
    page: `${selected} --demo`,
    plan: `${selected} --dry-run`,
    all,
    drafts: `${all} --demo`,
    curatedDrafts: `${all} --demo --curated`,
    curated: `${selected} --demo --curated`,
  }
}
