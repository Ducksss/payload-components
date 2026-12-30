'use client'

import { useId } from 'react'

import { usePreviewRadioGroup } from '../shared/usePreviewControls'

const flavours = ['Strawberry', 'Pistachio', 'Chocolate', 'Lemon'] as const
type Flavour = (typeof flavours)[number]

const colours = {
  Strawberry: ['#ff839f', '#b42a51', '#ffd1d7'],
  Pistachio: ['#bed476', '#648336', '#eef6b4'],
  Chocolate: ['#985238', '#4f1f24', '#d99469'],
  Lemon: ['#ffde55', '#df8e25', '#fff7b3'],
}

function Scoop({ flavour, y }: { flavour: Flavour; y: number }) {
  const [base, shade, shine] = colours[flavour]
  const id = useId()
  return (
    <g
      transform={'translate(0 ' + y + ')'}
      stroke="#581335"
      strokeWidth="3.5"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <defs>
        <radialGradient id={id} cx="37%" cy="20%" r="85%">
          <stop offset="0%" stopColor={shine} />
          <stop offset="65%" stopColor={base} />
          <stop offset="100%" stopColor={shade} />
        </radialGradient>
      </defs>
      <path
        d="M44 92C38 47 71 14 114 14C161 14 195 54 188 94Q211 116 182 123Q174 145 147 128Q136 149 116 134Q100 147 85 130Q64 146 52 127Q18 122 44 92Z"
        fill={'url(#' + id + ')'}
      />
      <g fill="none" stroke={shine} strokeWidth="6">
        <path d="M57 82Q61 52 86 42M69 93l3-7" />
      </g>
      <path
        d="M103 109Q144 123 170 86M149 116Q161 111 166 106"
        fill="none"
        stroke={shade}
        opacity=".65"
      />
      {flavour === 'Chocolate' && (
        <path
          fill={shade}
          stroke="none"
          d="M91 65l12-9 9 13-11 8ZM147 50l10 5-4 12-12-5ZM66 106l11 2-2 9-10-2Z"
        />
      )}
      {flavour === 'Lemon' && (
        <path stroke="white" fill="none" d="M118 45q8 12 22 0m-45 40q12-10 25-1" />
      )}
      {flavour === 'Pistachio' && (
        <path
          stroke={shade}
          fill="none"
          strokeWidth="6"
          d="m102 53 8 7m28-18-4 7m13 21 6 2m-64 30 8-5m34-12-4 5"
        />
      )}
      {flavour === 'Strawberry' && (
        <path
          stroke={shade}
          fill="none"
          strokeWidth="5"
          d="m104 48 1 4m33 27 2 4m10-30 2 3m-56 26-2 3m-14 24v3m41-46v2"
        />
      )}
    </g>
  )
}

function WaffleCone({ top, bottom }: { top: Flavour; bottom: Flavour }) {
  const id = useId()
  return (
    <svg
      className="doppio-cone"
      role="img"
      aria-label={top + ' gelato above ' + bottom + ' in a waffle cone'}
      data-top-scoop={top}
      data-bottom-scoop={bottom}
      viewBox="0 0 230 415"
    >
      <defs>
        <pattern id={id} width="26" height="34" patternUnits="userSpaceOnUse">
          <rect width="26" height="34" fill="#efab56" />
          <path d="M0 0L26 34M0 34L26 0" stroke="#ab5531" fill="none" strokeWidth="3" />
          <path d="M0 4L26 38M0 38L26 4" stroke="#ffd691" fill="none" strokeWidth="2" />
        </pattern>
      </defs>
      <g stroke="#581335" strokeWidth="4" strokeLinejoin="round">
        <path d="M51 213L109 399Q115 410 121 399L179 213Z" fill={'url(#' + id + ')'} />
        <path d="M43 208H187L182 241Q114 254 48 241Z" fill="#f6b863" />
        <path d="M54 232Q114 244 175 232" fill="none" stroke="#a54d2d" strokeWidth="3" />
      </g>
      <Scoop flavour={bottom} y={92} />
      <Scoop flavour={top} y={0} />
    </svg>
  )
}

export function ConeMixer() {
  const [top, setTop, syncTop] = usePreviewRadioGroup(flavours, 'Strawberry')
  const [bottom, setBottom, syncBottom] = usePreviewRadioGroup(flavours, 'Pistachio')
  const groups = [
    { name: 'Top scoop', current: top, choose: setTop, sync: syncTop },
    { name: 'Bottom scoop', current: bottom, choose: setBottom, sync: syncBottom },
  ]
  return (
    <section className="doppio-mixer" id="scoop-mixer" aria-labelledby="doppio-mixer-title">
      <h2 id="doppio-mixer-title">Build a cone</h2>
      <div className="doppio-result">
        <WaffleCone top={top} bottom={bottom} />
        <p role="status">
          {top} on {bottom}
        </p>
      </div>
      <div className="doppio-mix-controls">
        {groups.map(({ name, current, choose, sync }) => (
          <fieldset key={name} ref={sync}>
            <legend>{name}</legend>
            <div>
              {flavours.map((flavour) => (
                <label key={flavour}>
                  <input
                    type="radio"
                    name={name}
                    value={flavour}
                    checked={current === flavour}
                    onChange={() => choose(flavour)}
                  />
                  <span aria-hidden="true" style={{ backgroundColor: colours[flavour][0] }} />
                  {flavour}
                </label>
              ))}
            </div>
          </fieldset>
        ))}
        <div className="doppio-mix-actions">
          <button
            type="button"
            onClick={() => {
              setTop(bottom)
              setBottom(top)
            }}
          >
            Swap scoops
          </button>
          <button
            type="button"
            onClick={() => {
              setTop('Strawberry')
              setBottom('Pistachio')
            }}
          >
            Reset cone
          </button>
        </div>
      </div>
    </section>
  )
}
