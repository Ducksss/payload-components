import type { Block, Field } from 'payload'

import { contactChannelFields as sharedChannels, contactFields } from '@/blocks/shared/contactFields'
import { validateContactValue } from '@/blocks/shared/contactUrls'
import { validateSameOriginFormAction } from '@/blocks/shared/safeUrls'

import { contactRoutingFormThumbnail } from './thumbnail'

// Some routing instructions are deliberately not links (for example, a
// physical address). Keep the standalone Contact Channels block link-only.
const contactChannelFields = sharedChannels.map((field): Field => {
  if (field.type === 'select' && field.name === 'type') {
    return { ...field, options: [...field.options, { label: 'Plain text', value: 'text' }] }
  }
  if (field.type === 'text' && field.name === 'value' && !field.hasMany) {
    return {
      ...field,
      validate: (value: unknown, { siblingData }: Parameters<typeof validateContactValue>[1]) => {
        if (siblingData?.type === 'text') {
          return typeof value === 'string' && value.trim().length > 0 ? true : 'Enter a value.'
        }
        return validateContactValue(value, { siblingData })
      },
    }
  }
  return field
})

const validateFields = (rows: unknown) => {
  // Payload may provide a row count while editing, before nested data loads.
  if (rows == null) return true
  const count = Array.isArray(rows) ? rows.length : rows
  if (typeof count !== 'number' || count > 12) return 'Use up to 12 fields.'
  if (!Array.isArray(rows)) return true
  const used = new Set(['website', 'constructor', 'prototype'])
  for (const row of rows) {
    const name = row?.fieldName
    if (typeof name !== 'string' || !/^[a-zA-Z][a-zA-Z0-9_]{0,39}$/.test(name)) {
      return 'Start each field name with a letter, then use letters, digits or underscores (40 maximum).'
    }
    if (used.has(name)) return 'Use unique field names. Website, constructor and prototype are reserved.'
    used.add(name)
  }
  return true
}

export const ContactRoutingForm: Block = {
  slug: 'contactRoutingForm',
  // Existing apps must migrate stored data before adopting this identifier:
  // https://www.payload-components.xyz/docs/registry#installed-source-and-migrations
  dbName: 'pc_contact_route',
  interfaceName: 'ContactRoutingFormBlock',
  admin: {
    group: 'Contact',
    images: {
      thumbnail: contactRoutingFormThumbnail,
    },
  },
  fields: [
    // Shared contact core (eyebrow, title, description). Variant-specific fields
    // follow; edit the shared shape in @/blocks/shared/contactFields.
    ...contactFields,
    {
      name: 'channels',
      type: 'array',
      required: true,
      minRows: 1,
      maxRows: 4,
      admin: {
        initCollapsed: true,
      },
      fields: contactChannelFields,
    },
    {
      name: 'formTitle',
      type: 'text',
      custom: { payloadComponents: { localization: 'localized' } },
      required: true,
    },
    {
      name: 'formDescription',
      type: 'textarea',
      custom: { payloadComponents: { localization: 'localized' } },
    },
    {
      name: 'customFields',
      type: 'array',
      maxRows: 12,
      validate: validateFields,
      admin: {
        initCollapsed: true,
        description: 'Leave empty to use the standard inquiry form. Match field names to the POST handler.',
      },
      fields: [
        {
          name: 'label',
          type: 'text',
          required: true,
          custom: { payloadComponents: { localization: 'localized' } },
        },
        {
          name: 'fieldName',
          type: 'text',
          required: true,
          custom: { payloadComponents: { localization: 'global' } },
        },
        {
          name: 'inputType',
          type: 'select',
          required: true,
          defaultValue: 'text',
          options: [
            { label: 'Short text', value: 'text' },
            { label: 'Email', value: 'email' },
            { label: 'Phone', value: 'tel' },
            { label: 'Date', value: 'date' },
            { label: 'Long text', value: 'textarea' },
          ],
        },
        { name: 'isRequired', type: 'checkbox', defaultValue: false },
      ],
    },
    {
      name: 'formLabels',
      type: 'group',
      admin: { condition: (_, siblingData) => !siblingData?.customFields?.length },
      fields: [
        {
          name: 'name',
          type: 'text',
          custom: { payloadComponents: { localization: 'localized' } },
          defaultValue: 'Name',
          required: true,
        },
        {
          name: 'email',
          type: 'text',
          custom: { payloadComponents: { localization: 'localized' } },
          defaultValue: 'Email',
          required: true,
        },
        {
          name: 'organization',
          type: 'text',
          custom: { payloadComponents: { localization: 'localized' } },
          defaultValue: 'Organization',
          required: true,
        },
        {
          name: 'phone',
          type: 'text',
          custom: { payloadComponents: { localization: 'localized' } },
          defaultValue: 'Phone',
          required: true,
        },
        {
          name: 'message',
          type: 'text',
          custom: { payloadComponents: { localization: 'localized' } },
          defaultValue: 'Message',
          required: true,
        },
      ],
    },
    {
      name: 'submitLabel',
      type: 'text',
      custom: { payloadComponents: { localization: 'localized' } },
      defaultValue: 'Send inquiry',
      required: true,
    },
    {
      name: 'action',
      type: 'text',
      custom: { payloadComponents: { localization: 'global' } },
      validate: validateSameOriginFormAction,
      admin: {
        description: 'Set a same-origin POST handler to enable the form. Leave blank to keep it disabled.',
      },
    },
  ],
  labels: {
    plural: 'Contact Routing Form Blocks',
    singular: 'Contact Routing Form',
  },
}
