'use client'

import { useState } from 'react'

import { usePreviewCheckbox } from '../shared/usePreviewControls'

type Ingredient = { value: string; label: string }

// Use the same two-person measurements as the editable recipe in Payload.
function quantity(value: string, servings: number) {
  return value.replace(/^[0-9]+/, (amount) => String((Number(amount) * servings) / 2))
}

function ShoppingItem({ item, servings }: { item: Ingredient; servings: number }) {
  const [checked, setChecked, sync] = usePreviewCheckbox()
  return (
    <li>
      <label>
        <input
          type="checkbox"
          ref={sync}
          checked={checked}
          onChange={(event) => setChecked(event.target.checked)}
        />
        <span>{item.label}</span>
        <strong>{quantity(item.value, servings)}</strong>
      </label>
    </li>
  )
}

export function ShoppingList({ items }: { items: Ingredient[] }) {
  const [servings, setServings] = useState(2)
  return (
    <section className="saucy-list" id="shopping-list" aria-labelledby="saucy-list-title">
      <div className="saucy-list-head">
        <h2 id="saucy-list-title">Ingredients</h2>
        <div className="saucy-stepper">
          <button
            type="button"
            aria-label="Decrease servings"
            disabled={servings <= 1}
            onClick={() => setServings((current) => Math.max(1, current - 1))}
          >
            −
          </button>
          <output aria-live="polite">
            {servings} {servings === 1 ? 'serving' : 'servings'}
          </output>
          <button
            type="button"
            aria-label="Increase servings"
            disabled={servings >= 8}
            onClick={() => setServings((current) => Math.min(8, current + 1))}
          >
            +
          </button>
        </div>
      </div>
      <ul>
        {items.map((item) => (
          <ShoppingItem key={item.label} item={item} servings={servings} />
        ))}
      </ul>
    </section>
  )
}
