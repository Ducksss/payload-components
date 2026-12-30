'use client'

import { useCallback, useId, useState } from 'react'

const original = { line: 'Ag&?', size: 100, weight: 800 }

export function Typesetter() {
  const [proof, setProof] = useState(original)
  const id = useId()

  // Keep native edits made before hydration. Values stay in the page and
  // reset with the form, including when the proof has been cleared.
  const read = useCallback((form: HTMLFormElement | null) => {
    if (!form) return
    const [line, size, weight] = form.querySelectorAll('input')
    setProof({ line: line.value, size: size.valueAsNumber, weight: weight.valueAsNumber })
  }, [])

  return (
    <section className="sb-tester" aria-label="Variable type tester">
      <div className="sb-key">
        <h2>Unbounded</h2>
        <span>Variable sans</span>
        <span>200–900</span>
      </div>
      <div className="sb-sheet">
        <div className="sb-ticks" aria-hidden="true" />
        <div className="sb-proof" role="region" aria-label="Live specimen" tabIndex={0}>
          <div
            dir="auto"
            data-type-sample
            style={{ fontWeight: proof.weight, fontSize: proof.size * 0.25 + 'cqi' }}
          >
            {proof.line}
          </div>
        </div>
        <div className="sb-ticks" aria-hidden="true" />
      </div>
      <form
        aria-label="Specimen settings"
        ref={read}
        onSubmit={(e) => e.preventDefault()}
        onInput={(e) => read(e.currentTarget)}
        onReset={() => setProof(original)}
      >
        <div className="sb-text">
          <label htmlFor={id + '-line'}>Sample text</label>
          <input
            id={id + '-line'}
            type="text"
            defaultValue={original.line}
            autoComplete="off"
            spellCheck={false}
            placeholder="Type here"
            maxLength={72}
            dir="auto"
          />
        </div>
        <div className="sb-slider">
          <label htmlFor={id + '-size'}>Size</label>
          <span>{proof.size}%</span>
          <input
            id={id + '-size'}
            type="range"
            min={30}
            max={160}
            step={5}
            defaultValue={original.size}
            aria-valuetext={proof.size + '%'}
          />
        </div>
        <div className="sb-slider">
          <label htmlFor={id + '-weight'}>Weight</label>
          <span>{proof.weight}</span>
          <input
            id={id + '-weight'}
            type="range"
            min={200}
            max={900}
            step={10}
            defaultValue={original.weight}
          />
        </div>
        <button type="reset">
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            aria-hidden="true"
          >
            <path d="M3 5v6h6M3.5 11A8.6 8.6 0 1 1 5 17" />
          </svg>
          Reset
        </button>
      </form>
    </section>
  )
}
