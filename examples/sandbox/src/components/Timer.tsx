'use client'

import { useEffect, useState } from 'react'

export function Timer({ remainingMs }: { remainingMs: number }) {
  const [remaining, setRemaining] = useState(() => Math.ceil(remainingMs / 1000))
  useEffect(() => {
    // Measure elapsed time without comparing the browser's wall clock to the server's.
    const deadline = performance.now() + remainingMs
    let timer: ReturnType<typeof setTimeout>
    function update() {
      const left = Math.ceil((deadline - performance.now()) / 1000)
      if (left <= 0) {
        window.location.replace('/?expired=1')
        return
      }
      setRemaining(left)
      timer = setTimeout(update, 1000)
    }
    update()
    return () => clearTimeout(timer)
  }, [remainingMs])
  return (
    <span className="session-time" title="Private session time remaining">
      {[Math.floor(remaining / 60), remaining % 60]
        .map((n) => String(n).padStart(2, '0'))
        .join(':')}
    </span>
  )
}
