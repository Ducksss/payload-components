import type { CollectionConfig } from 'payload'
import { publishing } from './content'

const base = publishing('pages')
export const pageOptions: CollectionConfig = {
  ...base,
  fields: [{ name: 'title', type: 'text', required: true, maxLength: 120 }, ...base.fields],
}
