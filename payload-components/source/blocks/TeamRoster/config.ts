import type { Block } from 'payload'

import { teamFields, teamMemberFields } from '@/blocks/shared/teamFields'

import { teamRosterThumbnail } from './thumbnail'

export const TeamRoster: Block = {
  slug: 'teamRoster',
  // Existing apps must migrate stored data before adopting this identifier:
  // https://www.payload-components.xyz/docs/registry#installed-source-and-migrations
  dbName: 'pc_tea_ros',
  interfaceName: 'TeamRosterBlock',
  admin: {
    group: 'Team',
    images: {
      thumbnail: teamRosterThumbnail,
    },
  },
  fields: [
    // Shared team core (eyebrow, title). Variant-specific fields follow; edit the
    // shared shape in @/blocks/shared/teamFields.
    ...teamFields,
    {
      name: 'description',
      type: 'textarea',
      custom: { payloadComponents: { localization: 'localized' } },
    },
    {
      name: 'groups',
      type: 'array',
      required: true,
      minRows: 1,
      maxRows: 6,
      admin: {
        initCollapsed: true,
      },
      labels: {
        plural: 'Groups',
        singular: 'Group',
      },
      fields: [
        {
          name: 'label',
          type: 'text',
          custom: { payloadComponents: { localization: 'localized' } },
          required: true,
        },
        {
          name: 'members',
          type: 'array',
          required: true,
          minRows: 1,
          maxRows: 12,
          admin: {
            initCollapsed: true,
          },
          // Shared member shape — see @/blocks/shared/teamFields.
          fields: teamMemberFields,
        },
      ],
    },
  ],
  labels: {
    plural: 'Team Roster Blocks',
    singular: 'Team Roster',
  },
}
