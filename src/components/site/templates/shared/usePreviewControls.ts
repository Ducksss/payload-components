'use client'

import { useCallback, useState } from 'react'

// Native controls can change while the preview's scripts are still in flight.
// Read the live selection once at mount, before React takes over subsequent edits.
export function usePreviewRadioGroup<T extends string>(options: readonly T[], initial: T) {
  const [value, setValue] = useState(initial)
  const sync = useCallback(
    (group: HTMLFieldSetElement | null) => {
      const checked = group?.querySelector<HTMLInputElement>('input[type="radio"]:checked')
      const selected = options.find((option) => option === checked?.value)
      if (selected !== undefined) setValue(selected)
    },
    [options],
  )
  return [value, setValue, sync] as const
}

export function usePreviewCheckbox() {
  const [checked, setChecked] = useState(false)
  const sync = useCallback((input: HTMLInputElement | null) => {
    if (input) setChecked(input.checked)
  }, [])
  return [checked, setChecked, sync] as const
}
