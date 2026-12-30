import { kestrelDays, kestrelFilms } from '../../../../src/lib/templates/cinema-program'
import { garageCars } from '../../../../src/lib/templates/classic-garage'
import { danceClasses, danceDays, danceLevels } from '../../../../src/lib/templates/dance-studio'
import { veloursSeasons } from '../../../../src/lib/templates/floral-studio'
import { outdoorWalks } from '../../../../src/lib/templates/outdoor-adventure'
import { railwayStops } from '../../../../src/lib/templates/rail-journey'

// The custom controls use a handful of non-block data sets: schedules,
// colour palettes and similar source-editable options. Ship only those
// exports, not a second copy of the template's full initial page contents.
const widgets: Record<string, Record<string, unknown>> = {
  'cinema-program': { kestrelDays, kestrelFilms },
  'classic-garage': { garageCars },
  'dance-studio': { danceClasses, danceDays, danceLevels },
  'floral-studio': { veloursSeasons },
  'outdoor-adventure': { outdoorWalks },
  'rail-journey': { railwayStops },
}

export function widgetData(slug: string) {
  if (!Object.hasOwn(widgets, slug)) return
  return Object.entries(widgets[slug])
    .map(([name, data]) => {
      const assertion = name === 'outdoorWalks' ? '' : ' as const'
      return `export const ${name} = ${JSON.stringify(data, null, 2)}${assertion}\n`
    })
    .join('\n')
}
