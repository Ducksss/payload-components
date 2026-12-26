'use client'

import type { CSSProperties } from 'react'

import { useState } from 'react'

import type { PricingDemoContent } from '@/lib/demo-content'

/* The user's possible brand colors, not the site's. White text clears AA on
 * every one of them. */
const colors = [
  { name: 'Black', value: '#18181b' },
  { name: 'Blue', value: '#1d4ed8' },
  { name: 'Green', value: '#00774f' },
  { name: 'Red', value: '#be123c' },
  { name: 'Orange', value: '#c2410c' },
]

const corners = [
  { name: 'Square', value: '0px' },
  { name: 'Soft', value: '8px' },
  { name: 'Round', value: '20px' },
]

export function ThemeSample({ plans, title }: Pick<PricingDemoContent, 'plans' | 'title'>) {
  const [color, setColor] = useState('Green')
  const [corner, setCorner] = useState('Soft')
  const theme = {
    '--theme-color': colors.find(({ name }) => name === color)?.value,
    '--theme-corner': corners.find(({ name }) => name === corner)?.value,
  } as CSSProperties

  return (
    <div className="lp-theme">
      <div className="lp-theme-controls">
        <div aria-label="Color" className="lp-theme-control" role="group">
          <span aria-hidden="true" className="lp-theme-label">
            Color
          </span>
          {colors.map(({ name, value }) => (
            <button
              aria-label={name}
              aria-pressed={name === color}
              className="lp-swatch"
              key={name}
              onClick={() => setColor(name)}
              type="button"
            >
              <span className="lp-swatch-dot" style={{ background: value }} />
            </button>
          ))}
        </div>
        <div aria-label="Corners" className="lp-theme-control" role="group">
          <span aria-hidden="true" className="lp-theme-label">
            Corners
          </span>
          {corners.map(({ name }) => (
            <button
              aria-pressed={name === corner}
              className="lp-corner"
              key={name}
              onClick={() => setCorner(name)}
              type="button"
            >
              {name}
            </button>
          ))}
        </div>
      </div>

      <div aria-hidden="true" className="lp-sample" style={theme}>
        <p className="lp-sample-title">{title}</p>
        <div className="lp-sample-plans">
          {plans.map(({ description, featured, features, link, name, period, price }) => (
            <div className="lp-sample-plan" data-featured={featured} key={name}>
              <p className="lp-sample-name">
                {name} {featured ? <span className="lp-sample-badge">Popular</span> : null}
              </p>
              <p className="lp-sample-price">
                <span className="lp-sample-amount">{price}</span> {period}
              </p>
              <p className="lp-sample-description">{description}</p>
              <p className="lp-sample-button">{link.label}</p>
              <ul className="lp-sample-features">
                {features.slice(0, 3).map((feature) => (
                  <li className="lp-sample-feature" key={feature}>
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
