import { readFile } from 'node:fs/promises'

import { describe, expect, it } from 'vitest'
import { parse } from 'yaml'

const issueUrl = 'https://github.com/Ducksss/payload-components/issues/new?template='
const readForm = async (name: string) =>
  parse(await readFile(`.github/ISSUE_TEMPLATE/${name}.yml`, 'utf8')) as {
    body: {
      id?: string
      type: string
      validations?: { required?: boolean }
      attributes: { options?: { label: string; required?: boolean }[] }
    }[]
  }

describe('community install reports', () => {
  it('links first-time installers directly to feedback and bug forms that exist', async () => {
    for (const name of ['show-and-tell', 'bug_report']) {
      const form = await readForm(name)
      expect(form.body.length).toBeGreaterThan(0)
      for (const file of ['README.md', 'content/docs/first-block.mdx']) {
        expect(await readFile(file, 'utf8'), file).toContain(`${issueUrl}${name}.yml`)
      }
    }
  })

  it('accepts feedback without a project URL or permission to publish a listing', async () => {
    const { body } = await readForm('show-and-tell')
    const required = body.filter((field) => field.validations?.required).map(({ id }) => id)
    expect(required).toEqual(['interest', 'story'])
    expect(body).toContainEqual(expect.objectContaining({ id: 'link', type: 'input' }))
    const consent = body.find(({ id }) => id === 'showcase')
    expect(consent?.type).toBe('checkboxes')
    expect(consent?.attributes.options).toHaveLength(1)
    const optIn = consent?.attributes.options?.[0]
    expect(optIn?.required).not.toBe(true)
    expect(optIn?.label).toMatch(/community examples/i)
  })
})
