import { useEffect, useMemo, useRef, useState } from 'react'
import { materiasUnicas, temasUnicos, toExportable } from '../lib/cards'
import { descargarJSON } from '../lib/download'

/** Checkbox con soporte para el estado intermedio (propiedad del DOM, no atributo). */
function TriCheckbox({ checked, indeterminate, onChange, className = '' }) {
  const ref = useRef(null)
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = !checked && indeterminate
  }, [checked, indeterminate])
  return (
    <input
      ref={ref}
      type="checkbox"
      checked={checked}
      onChange={onChange}
      onClick={(e) => e.stopPropagation()}
      className={`h-4 w-4 shrink-0 cursor-pointer accent-indigo-600 ${className}`}
    />
  )
}

export default function ExportPanel({ cards }) {
  // Jerarquía: [{ materia, temas: [{ tema, items: [card] }] }]
  const arbol = useMemo(() => {
    return materiasUnicas(cards).map((materia) => {
      const deMateria = cards.filter((c) => c.materia === materia)
      return {
        materia,
        temas: temasUnicos(deMateria, null).map((tema) => ({
          tema,
          items: deMateria.filter((c) => c.tema === tema),
        })),
      }
    })
  }, [cards])

  const [seleccion, setSeleccion] = useState(() => new Set())
  const [abiertos, setAbiertos] = useState(() => new Set()) // claves de nodos expandidos

  const toggleAbierto = (clave) => {
    setAbiertos((prev) => {
      const next = new Set(prev)
      next.has(clave) ? next.delete(clave) : next.add(clave)
      return next
    })
  }

  // Marca/desmarca un conjunto de ids a la vez.
  const setIds = (ids, incluir) => {
    setSeleccion((prev) => {
      const next = new Set(prev)
      ids.forEach((id) => (incluir ? next.add(id) : next.delete(id)))
      return next
    })
  }

  const idsDe = (items) => items.map((c) => c.id)

  const todosLosIds = useMemo(() => cards.map((c) => c.id), [cards])
  const total = seleccion.size

  const seleccionadas = useMemo(
    () => cards.filter((c) => seleccion.has(c.id)),
    [cards, seleccion],
  )

  const descargar = () => {
    descargarJSON(toExportable(seleccionadas), 'flashcards-export.json')
  }

  // Estado (checked / indeterminate) de un grupo según cuántos de sus ids están elegidos.
  const estadoGrupo = (ids) => {
    const elegidos = ids.filter((id) => seleccion.has(id)).length
    return {
      checked: ids.length > 0 && elegidos === ids.length,
      indeterminate: elegidos > 0 && elegidos < ids.length,
      elegidos,
    }
  }

  return (
    <div>
      {/* Barra superior */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setSeleccion(new Set(todosLosIds))}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 active:scale-95 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600"
          >
            Seleccionar todo
          </button>
          <button
            onClick={() => setSeleccion(new Set())}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 active:scale-95 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600"
          >
            Limpiar
          </button>
        </div>
        <span className="text-sm text-slate-500 dark:text-slate-400">
          Seleccionadas: <strong className="text-slate-800 dark:text-slate-100">{total}</strong>
        </span>
      </div>

      {/* Árbol */}
      <div className="max-h-96 space-y-1 overflow-auto rounded-lg border border-slate-100 bg-slate-50 p-2 dark:border-slate-700 dark:bg-slate-900/50">
        {arbol.map(({ materia, temas }) => {
          const idsMateria = idsDe(temas.flatMap((t) => t.items))
          const em = estadoGrupo(idsMateria)
          const mAbierta = abiertos.has(materia)
          return (
            <div key={materia}>
              <div
                className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-700"
                onClick={() => toggleAbierto(materia)}
              >
                <span className="w-4 text-xs text-slate-400 dark:text-slate-500">{mAbierta ? '▾' : '▸'}</span>
                <TriCheckbox
                  checked={em.checked}
                  indeterminate={em.indeterminate}
                  onChange={(e) => setIds(idsMateria, e.target.checked)}
                />
                <span className="min-w-0 flex-1 truncate text-sm font-semibold text-indigo-700 dark:text-indigo-400">
                  {materia}
                </span>
                <span className="shrink-0 text-xs text-slate-400 dark:text-slate-500">
                  ({em.elegidos}/{idsMateria.length})
                </span>
              </div>

              {mAbierta &&
                temas.map(({ tema, items }) => {
                  const idsTema = idsDe(items)
                  const et = estadoGrupo(idsTema)
                  const claveTema = `${materia}__${tema}`
                  const tAbierto = abiertos.has(claveTema)
                  return (
                    <div key={claveTema} className="ml-5">
                      <div
                        className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1 hover:bg-slate-100 dark:hover:bg-slate-700"
                        onClick={() => toggleAbierto(claveTema)}
                      >
                        <span className="w-4 text-xs text-slate-400 dark:text-slate-500">{tAbierto ? '▾' : '▸'}</span>
                        <TriCheckbox
                          checked={et.checked}
                          indeterminate={et.indeterminate}
                          onChange={(e) => setIds(idsTema, e.target.checked)}
                        />
                        <span className="min-w-0 flex-1 truncate text-sm font-medium text-slate-700 dark:text-slate-200">
                          {tema}
                        </span>
                        <span className="shrink-0 text-xs text-slate-400 dark:text-slate-500">
                          ({et.elegidos}/{idsTema.length})
                        </span>
                      </div>

                      {tAbierto && (
                        <ul className="ml-9 space-y-0.5 py-0.5">
                          {items.map((c) => (
                            <li key={c.id}>
                              <label className="flex cursor-pointer items-start gap-2 rounded-md px-2 py-1 hover:bg-slate-100 dark:hover:bg-slate-700">
                                <TriCheckbox
                                  checked={seleccion.has(c.id)}
                                  indeterminate={false}
                                  onChange={(e) => setIds([c.id], e.target.checked)}
                                  className="mt-0.5"
                                />
                                <span className="min-w-0 break-words text-sm text-slate-600 dark:text-slate-300">
                                  {c.pregunta}
                                </span>
                              </label>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )
                })}
            </div>
          )
        })}
      </div>

      {/* Descargar */}
      <button
        onClick={descargar}
        disabled={total === 0}
        className="mt-4 w-full rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 active:scale-95 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:active:scale-100"
      >
        ⬇ Descargar JSON ({total})
      </button>
    </div>
  )
}
