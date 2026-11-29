import { useCallback, useEffect, useState } from 'react'

export function useCronometro(activo: boolean) {
  const [segundos, setSegundos] = useState(0)

  useEffect(() => {
    if (!activo) return
    const id = window.setInterval(() => setSegundos((s) => s + 1), 1000)
    return () => window.clearInterval(id)
  }, [activo])

  const reiniciar = useCallback(() => setSegundos(0), [])
  return { segundos, reiniciar }
}
