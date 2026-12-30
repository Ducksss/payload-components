import config from '@payload-config'
import { getPayload } from 'payload'
import { installGallery } from '../src/gallery'
import { cleanExpired } from '../src/sessions'

const payload = await getPayload({ config })
try {
  if (process.argv[2] === 'cleanup') {
    let count = 0
    let removed
    do {
      removed = await cleanExpired(payload)
      count += removed
    } while (removed)
    console.log('Removed %d expired sessions.', count)
  } else if (process.argv[2] === 'setup') {
    await payload.db.migrate()
    console.log('Sandbox gallery ready (%d illustrations).', await installGallery(payload))
  } else {
    throw new Error('Expected a database command of setup or cleanup.')
  }
} finally {
  await payload.destroy()
}
