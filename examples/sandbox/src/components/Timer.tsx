'use client'

import { useEffect, useState } from 'react'

export function Timer({ until }: { until: string }) {
  const [remaining, setRemaining] = useState<number>()
  useEffect(() => {
    function update() {
      const left = Math.ceil((Date.parse(until) - Date.now()) / 1000)
      if (left <= 0) {
        window.location.replace('/?expired=1')
        return
      }
      setRemaining(Math.max(0, left))
    }
    update()
    const timer = setInterval(update, 1000)
    return () => clearInterval(timer)
  }, [until])
  return (
    <span className="session-time" title="Private session time remaining">
      {remaining === undefined
        ? '––:––'
        : [Math.floor(remaining / 60), remaining % 60]
            .map((n) => String(n).padStart(2, '0'))
            .join(':')}
    </span>
  )
}
