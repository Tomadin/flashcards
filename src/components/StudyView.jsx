import { useEffect, useMemo, useState } from 'react'
import { barajar, materiasUnicas, temasUnicos } from '../lib/cards'
import Flashcard from './Flashcard'

const TODAS = '__todas__'

export default function StudyView({ cards, onIrACrear }) {
  const [materia, setMateria] = useState(TODAS)
  const [tema, setTema] = useState(TODAS)
  const [aleatorio, setAleatorio] = useState(false)
  const [semilla, setSemilla] = useState(0) // fuerza un re-barajado al incrementarse
  const [orden, setOrden] = useState([]) // ids en el orden de estudio
  const [indice, setIndice] = useState(0)
  const [flipped, setFlipped] = useState(false)

  const materias = useMemo(() => materiasUnicas(cards), [cards])
  const temas = useMemo(
    () => temasUnicos(cards, materia === TODAS ? null : materia),
    [cards, materia],
  )

  // Tarjetas que pasan el filtro actual.
  const filtradas = useMemo(() => {
    return cards.filter(
      (c) =>
        (materia === TODAS || c.materia === materia) &&
        (tema === TODAS || c.tema === tema),
    )
  }, [cards, materia, tema])

  // Recalcula el orden de estudio cuando cambia el filtro, el modo aleatorio
  // o la semilla (cada toque de "Barajar" incrementa la semilla y re-mezcla).
  useEffect(() => {
    const base = aleatorio ? barajar(filtradas) : filtradas
    setOrden(base.map((c) => c.id))
    setIndice(0)
    setFlipped(false)
  }, [filtradas, aleatorio, semilla])

  // Activa el modo aleatorio o, si ya está activo, fuerza un nuevo barajado.
  const barajarAhora = () => {
    if (aleatorio) setSemilla((s) => s + 1)
    else setAleatorio(true)
  }

  // Si la materia elegida ya no tiene el tema seleccionado, vuelve a "Todas".
  useEffect(() => {
    if (tema !== TODAS && !temas.includes(tema)) setTema(TODAS)
  }, [temas, tema])

  const mazo = useMemo(
    () => orden.map((id) => cards.find((c) => c.id === id)).filter(Boolean),
    [orden, cards],
  )
  const total = mazo.length
  const actual = mazo[indice]

  const ir = (delta) => {
    setFlipped(false)
    setIndice((i) => (i + delta + total) % total)
  }

  // Navegación con teclado: flechas y barra espaciadora.
  useEffect(() => {
    const onKey = (e) => {
      if (total === 0) return
      if (e.key === 'ArrowRight') ir(1)
      else if (e.key === 'ArrowLeft') ir(-1)
      else if (e.key === ' ') {
        e.preventDefault()
        setFlipped((f) => !f)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [total])

  if (cards.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-600 dark:bg-slate-800">
        <p className="mb-3 text-slate-600 dark:text-slate-300">Todavía no tenés tarjetas para estudiar.</p>
        <button
          onClick={onIrACrear}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          ✏️ Crear o importar tarjetas
        </button>
      </div>
    )
  }

  const selectCls =
    'min-w-0 flex-1 truncate rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100 sm:w-44 sm:flex-none'

  return (
    <div className="space-y-5">
      {/* Controles */}
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800">
        <label className="flex w-full items-center gap-2 text-sm text-slate-600 dark:text-slate-300 sm:w-auto">
          Materia
          <select className={selectCls} value={materia} onChange={(e) => setMateria(e.target.value)}>
            <option value={TODAS}>Todas</option>
            {materias.map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
        </label>

        <label className="flex w-full items-center gap-2 text-sm text-slate-600 dark:text-slate-300 sm:w-auto">
          Tema
          <select className={selectCls} value={tema} onChange={(e) => setTema(e.target.value)}>
            <option value={TODAS}>Todos</option>
            {temas.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </label>

        <button
          onClick={barajarAhora}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-semibold shadow-sm transition active:scale-95 ${
            aleatorio
              ? 'border-indigo-600 bg-indigo-600 text-white hover:bg-indigo-700'
              : 'border-slate-300 bg-white text-slate-700 hover:border-slate-400 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600'
          }`}
        >
          🔀 {aleatorio ? 'Volver a barajar' : 'Barajar'}
        </button>
        {aleatorio && (
          <button
            onClick={() => setAleatorio(false)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-600 shadow-sm transition hover:bg-slate-50 active:scale-95 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600"
          >
            Orden original
          </button>
        )}
      </div>

      {total === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-400">
          No hay tarjetas con este filtro. Probá con otra materia o tema.
        </div>
      ) : (
        <>
          {/* Progreso */}
          <div>
            <div className="mb-1 flex justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>Tarjeta {indice + 1} de {total}</span>
              <span>{Math.round(((indice + 1) / total) * 100)}%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
              <div
                className="h-full rounded-full bg-indigo-600 transition-all"
                style={{ width: `${((indice + 1) / total) * 100}%` }}
              />
            </div>
          </div>

          <Flashcard card={actual} flipped={flipped} onFlip={() => setFlipped((f) => !f)} />

          {/* Navegación */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={() => ir(-1)}
              className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 active:scale-95 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              ← <span className="hidden sm:inline">Anterior</span>
            </button>
            <button
              onClick={() => setFlipped((f) => !f)}
              className="flex-1 rounded-lg bg-slate-800 px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-900 active:scale-95 dark:bg-indigo-600 dark:hover:bg-indigo-500"
            >
              Voltear
            </button>
            <button
              onClick={() => ir(1)}
              className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 active:scale-95 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <span className="hidden sm:inline">Siguiente</span> →
            </button>
          </div>
          <p className="hidden text-center text-xs text-slate-400 dark:text-slate-500 sm:block">
            Atajos: ← / → para navegar · barra espaciadora para voltear
          </p>
        </>
      )}
    </div>
  )
}
