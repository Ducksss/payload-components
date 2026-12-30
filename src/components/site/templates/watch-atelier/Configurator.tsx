'use client'

import { usePreviewRadioGroup } from '../shared/usePreviewControls'
import { Watch, dials, straps } from './Watch'

const faces = Object.keys(dials) as (keyof typeof dials)[]
const bands = Object.keys(straps) as (keyof typeof straps)[]

function Swatches<T extends string>({
  name,
  label,
  options,
  materials,
  onPick,
  value,
  sync,
}: {
  name: string
  label: string
  options: T[]
  materials: Record<T, string[]>
  onPick: (item: T) => void
  value: T
  sync: (group: HTMLFieldSetElement | null) => void
}) {
  return (
    <fieldset ref={sync}>
      <legend>{label}</legend>
      <div>
        {options.map((option) => {
          const [base, one, two, three] = materials[option]
          return (
            <label key={option}>
              <input
                type="radio"
                name={name}
                value={option}
                checked={value === option}
                onChange={() => onPick(option)}
              />
              <span>
                <i
                  aria-hidden="true"
                  style={{
                    background:
                      'linear-gradient(133deg, ' +
                      two +
                      ', ' +
                      one +
                      ' 34%, ' +
                      three +
                      ' 70%, ' +
                      base +
                      ')',
                  }}
                />
                {option}
              </span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
export function Configurator() {
  const [dial, chooseDial, syncDial] = usePreviewRadioGroup(faces, 'Petrol')
  const [strap, chooseStrap, syncStrap] = usePreviewRadioGroup(bands, 'Cognac')
  return (
    <section aria-label="Courbe 38 configurator" className="verrin-config">
      <div className="verrin-stage">
        <Watch dial={dial} strap={strap} />
      </div>
      <div className="verrin-materials">
        <Swatches
          name="verrin-dial"
          label="Dial finish"
          materials={dials}
          options={faces}
          onPick={chooseDial}
          value={dial}
          sync={syncDial}
        />
        <Swatches
          name="verrin-strap"
          label="Leather strap"
          materials={straps}
          options={bands}
          onPick={chooseStrap}
          value={strap}
          sync={syncStrap}
        />
        <output aria-atomic="true" aria-live="polite">
          {dial} dial · {strap} strap
        </output>
      </div>
    </section>
  )
}
