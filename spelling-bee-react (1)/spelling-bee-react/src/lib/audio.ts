// Utilidades de audio del navegador (JavaScript puro)

export function hablar(texto: string, velocidad = 0.8) {
  if (!('speechSynthesis' in window)) return
  window.speechSynthesis.cancel()
  const voz = new SpeechSynthesisUtterance(texto)
  voz.lang = 'en-US'
  voz.rate = velocidad
  window.speechSynthesis.speak(voz)
}

export async function reproducirTono(duracionMs = 1000) {
  const ctx = new AudioContext()
  const oscilador = ctx.createOscillator()
  const ganancia = ctx.createGain()
  ganancia.gain.value = 0.15
  oscilador.frequency.value = 440
  oscilador.connect(ganancia)
  ganancia.connect(ctx.destination)
  oscilador.start()
  await new Promise((resolver) => window.setTimeout(resolver, duracionMs))
  oscilador.stop()
  await ctx.close()
}

// Mide el volumen del micrófono durante unos segundos y devuelve el nivel máximo (0 a 1)
export async function medirMicrofono(alNivel: (nivel: number) => void, duracionMs = 3000): Promise<number> {
  const flujo = await navigator.mediaDevices.getUserMedia({ audio: true })
  const ctx = new AudioContext()
  const fuente = ctx.createMediaStreamSource(flujo)
  const analizador = ctx.createAnalyser()
  analizador.fftSize = 256
  fuente.connect(analizador)
  const datos = new Uint8Array(analizador.fftSize)
  let maximo = 0

  await new Promise<void>((resolver) => {
    const id = window.setInterval(() => {
      analizador.getByteTimeDomainData(datos)
      let suma = 0
      for (const valor of datos) {
        const n = (valor - 128) / 128
        suma += n * n
      }
      const rms = Math.sqrt(suma / datos.length)
      maximo = Math.max(maximo, rms)
      alNivel(Math.min(1, rms * 4))
    }, 100)
    window.setTimeout(() => {
      window.clearInterval(id)
      resolver()
    }, duracionMs)
  })

  flujo.getTracks().forEach((pista) => pista.stop())
  await ctx.close()
  alNivel(0)
  return maximo
}
