import { useState } from 'react'
import { fusionarCards, parseImport } from '../lib/cards'

const EJEMPLO = `[
  {
    "materia": "Cardiología",
    "tema": "Electrofisiología",
    "pregunta": "¿Frecuencia normal del nódulo sinusal?",
    "respuesta": "Entre 60 y 100 lpm en reposo."
  }
]`

export default function JsonImport({ cards: existentes = [], onImportar }) {
  const [texto, setTexto] = useState('')
  const [resultado, setResultado] = useState(null) // {tipo, mensaje, errores}

  const procesar = (raw) => {
    const { ok, cards, errores } = parseImport(raw)
    if (!ok) {
      setResultado({
        tipo: 'error',
        mensaje: 'No se importó ninguna tarjeta.',
        errores,
      })
      return
    }

    // Fusiona evitando duplicados respecto a lo ya guardado y dentro del lote.
    const { unicas, duplicados } = fusionarCards(existentes, cards)
    const sufijoDup = duplicados > 0 ? ` · se omitieron ${duplicados} duplicada(s)` : ''

    if (unicas.length === 0) {
      setResultado({
        tipo: 'info',
        mensaje: `Todas las tarjetas ya existían${sufijoDup ? `: ${duplicados} duplicada(s)` : ''}.`,
        errores,
      })
      setTexto('')
      return
    }

    onImportar(unicas)
    setResultado({
      tipo: 'ok',
      mensaje: `✓ Se importaron ${unicas.length} tarjeta(s)${sufijoDup}.`,
      errores,
    })
    setTexto('')
  }

  const onArchivo = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => procesar(String(reader.result))
    reader.readAsText(file)
    e.target.value = '' // permite re-subir el mismo archivo
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
      <h2 className="mb-1 text-base font-semibold text-slate-900 dark:text-slate-100">Importar JSON</h2>
      <p className="mb-3 text-xs text-slate-500 dark:text-slate-400">
        Pegá un arreglo de tarjetas o subí un archivo <code>.json</code>.
      </p>

      <textarea
        className="w-full resize-none rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100 dark:placeholder:text-slate-500"
        rows={6}
        value={texto}
        onChange={(e) => {
          setTexto(e.target.value)
          setResultado(null)
        }}
        placeholder={EJEMPLO}
      />

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          onClick={() => procesar(texto)}
          disabled={!texto.trim()}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          Importar texto
        </button>

        <label className="cursor-pointer rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-700">
          Subir archivo
          <input type="file" accept=".json,application/json" className="hidden" onChange={onArchivo} />
        </label>

        <button
          onClick={() => {
            setTexto(EJEMPLO)
            setResultado(null)
          }}
          className="text-sm text-indigo-600 hover:underline dark:text-indigo-400"
        >
          Ver ejemplo
        </button>
      </div>

      {resultado && (
        <div className="mt-3 text-sm">
          <p
            className={
              resultado.tipo === 'ok'
                ? 'text-green-600 dark:text-green-400'
                : resultado.tipo === 'info'
                  ? 'text-amber-600 dark:text-amber-400'
                  : 'text-red-600 dark:text-red-400'
            }
          >
            {resultado.mensaje}
          </p>
          {resultado.errores.length > 0 && (
            <ul className="mt-1 max-h-28 list-inside list-disc overflow-auto text-xs text-amber-700 dark:text-amber-500">
              {resultado.errores.map((err, i) => (
                <li key={i}>{err}</li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  )
}
