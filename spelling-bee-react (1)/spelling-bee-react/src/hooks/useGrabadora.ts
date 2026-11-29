import { useEffect, useRef, useState } from 'react'

// Graba la voz del alumno para el modal «Escúchate»
export function useGrabadora() {
  const [grabando, setGrabando] = useState(false)
  const [url, setUrl] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const grabadora = useRef<MediaRecorder | null>(null)
  const trozos = useRef<Blob[]>([])

  async function iniciar() {
    try {
      const flujo = await navigator.mediaDevices.getUserMedia({ audio: true })
      const rec = new MediaRecorder(flujo)
      trozos.current = []
      rec.ondataavailable = (e) => trozos.current.push(e.data)
      rec.onstop = () => {
        const blob = new Blob(trozos.current, { type: rec.mimeType })
        setUrl((anterior) => {
          if (anterior) URL.revokeObjectURL(anterior)
          return URL.createObjectURL(blob)
        })
        flujo.getTracks().forEach((pista) => pista.stop())
      }
      rec.start()
      grabadora.current = rec
      setError(null)
      setGrabando(true)
    } catch {
      setError('No se pudo usar el micrófono. Revisa los permisos del navegador.')
    }
  }

  function detener() {
    grabadora.current?.stop()
    setGrabando(false)
  }

  useEffect(() => {
    return () => {
      if (url) URL.revokeObjectURL(url)
    }
  }, [url])

  return { grabando, url, error, iniciar, detener }
}
