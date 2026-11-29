import { Mic, Square, Volume2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { useGrabadora } from '@/hooks/useGrabadora'
import { hablar } from '@/lib/audio'

// Modal «Escúchate»: graba tu voz y la compara con el audio original
export function EscuchateDialog({ palabra }: { palabra: string }) {
  const { grabando, url, error, iniciar, detener } = useGrabadora()

  return (
    <Dialog>
      <DialogTrigger render={<Button variant="secondary" size="lg" />}>
        <Mic className="size-5" /> Escúchate
      </DialogTrigger>
      <DialogContent>
        <DialogTitle>Escúchate</DialogTitle>
        <DialogDescription>Graba tu pronunciación y compárala con el audio original.</DialogDescription>

        <div className="my-6 flex flex-col items-center gap-4">
          <div
            className={`flex size-20 items-center justify-center rounded-full bg-[#db7f8e] text-white ${grabando ? 'animate-pulse' : ''}`}
          >
            <Mic className="size-9" />
          </div>
          <p className="text-sm font-semibold">{grabando ? 'Grabando…' : url ? 'Grabación lista' : 'Listo para grabar'}</p>
          {url && <audio controls src={url} className="w-full" />}
          {error && <p className="text-sm text-danger-foreground">{error}</p>}
        </div>

        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="outline" onClick={() => hablar(palabra)}>
            <Volume2 className="size-4" /> Audio original
          </Button>
          {grabando ? (
            <Button onClick={detener}>
              <Square className="size-4" /> Detener
            </Button>
          ) : (
            <Button onClick={iniciar}>
              <Mic className="size-4" /> Grabar
            </Button>
          )}
          <DialogClose render={<Button variant="soft" />}>Cerrar</DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  )
}
