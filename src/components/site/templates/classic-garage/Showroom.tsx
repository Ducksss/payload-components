'use client'

import { useId } from 'react'
import Image from 'next/image'

import Link from '@/i18n/Link'
import { usePreviewRadioGroup } from '../shared/usePreviewControls'

type Car = {
  path: string
  name: string
  model: string
  maker: string
  year: string
  engine: string
  position: string
  href: string
  photo: string
  alt: string
  width: number
  height: number
  thumbnail: string
}

export function Showroom({ cars, paths }: { cars: Car[]; paths: string[] }) {
  const [path, select, sync] = usePreviewRadioGroup(paths, paths[0])
  const id = useId()
  const index = paths.indexOf(path)
  const car = cars[index]

  return (
    <section className="rg-showroom" aria-label="Showroom" data-model={path}>
      <div className="rg-stage">
        <Image
          className="rg-plate"
          src={car.photo}
          alt={car.alt}
          width={car.width}
          height={car.height}
          unoptimized
          loading="eager"
          fetchPriority="high"
        />
        <div className="rg-caption">
          <div className="rg-specimen" aria-live="polite" aria-atomic="true">
            <p className="rg-overline">Model file / 0{index + 1}</p>
            <h2>
              {car.maker} <span>{car.model}</span>
            </h2>
            <dl>
              <div>
                <dt>Debut</dt>
                <dd>{car.year}</dd>
              </div>
              <div>
                <dt>Engine</dt>
                <dd>{car.engine}</dd>
              </div>
              <div>
                <dt>Layout</dt>
                <dd>{car.position}-engine</dd>
              </div>
            </dl>
          </div>
          <Link className="rg-open" href={car.href} aria-label={'Open ' + car.name + ' file'}>
            Open model file
            <svg
              aria-hidden="true"
              width="31"
              height="19"
              viewBox="0 0 31 19"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path d="M1 9.5h28m-9-8 9 8-9 8" />
            </svg>
          </Link>
        </div>
      </div>
      <fieldset ref={sync} className="rg-selector">
        <legend className="sr-only">Featured car</legend>
        {cars.map((item, i) => (
          <label key={item.path}>
            <input
              type="radio"
              name={id}
              value={item.path}
              checked={path === item.path}
              onChange={() => select(item.path)}
              aria-label={item.name}
            />
            <Image src={item.thumbnail} unoptimized width={118} height={76} alt="" />
            <span className="rg-model-tag">
              <span>
                0{i + 1} / {item.year}
              </span>
              {item.name}
            </span>
          </label>
        ))}
      </fieldset>
    </section>
  )
}
