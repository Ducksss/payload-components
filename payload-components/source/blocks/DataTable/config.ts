import type { Block } from 'payload'

import { dataTableThumbnail } from './thumbnail'

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null

const validateRows = (rows: unknown, { siblingData }: { siblingData: unknown }) => {
  // Payload's form can supply a row count before it has the full nested data.
  const count = Array.isArray(rows) ? rows.length : rows
  if (typeof count !== 'number' || count < 1 || count > 100) return 'Enter 1 to 100 rows.'
  if (!Array.isArray(rows) || !isRecord(siblingData) || !Array.isArray(siblingData.columns)) {
    return true
  }

  const columns = siblingData.columns
  for (const [i, row] of rows.entries()) {
    if (!isRecord(row) || !Array.isArray(row.cells) || row.cells.length !== columns.length) {
      return `Row ${i + 1} needs one cell per column (${columns.length} total).`
    }
    for (const [j, cell] of row.cells.entries()) {
      if (columns[j]?.format !== 'number') continue
      const value = isRecord(cell) && typeof cell.value === 'string' ? cell.value.trim() : ''
      if (!/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(value) || !Number.isFinite(Number(value))) {
        return `Row ${i + 1}, column ${j + 1}: enter a decimal number without units or separators.`
      }
    }
  }
  return true
}

export const DataTable: Block = {
  slug: 'dataTable',
  dbName: 'pc_data_tbl',
  interfaceName: 'DataTableBlock',
  admin: {
    group: 'Post editor',
    images: {
      thumbnail: dataTableThumbnail,
    },
  },
  labels: { singular: 'Data Table', plural: 'Data Tables' },
  fields: [
    {
      name: 'caption',
      type: 'text',
      custom: { payloadComponents: { localization: 'localized' } },
      required: true,
      admin: { description: 'Describe the comparison for readers and screen readers.' },
    },
    {
      name: 'columns',
      type: 'array',
      required: true,
      minRows: 1,
      maxRows: 12,
      fields: [
        {
          name: 'label',
          type: 'text',
          custom: { payloadComponents: { localization: 'localized' } },
          required: true,
        },
        {
          name: 'format',
          type: 'select',
          defaultValue: 'text',
          required: true,
          options: [
            { label: 'Text', value: 'text' },
            { label: 'Number', value: 'number' },
          ],
        },
      ],
    },
    {
      name: 'rows',
      type: 'array',
      required: true,
      minRows: 1,
      maxRows: 100,
      validate: validateRows,
      admin: { initCollapsed: true, description: 'Keep cells in the same order as the columns.' },
      fields: [
        {
          name: 'cells',
          type: 'array',
          required: true,
          minRows: 1,
          maxRows: 12,
          fields: [
            {
              name: 'value',
              type: 'text',
              custom: { payloadComponents: { localization: 'localized' } },
              required: true,
              admin: {
                description:
                  'For numeric columns, use a decimal point and put units in the heading.',
              },
            },
          ],
        },
      ],
    },
  ],
}
