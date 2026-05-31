import { useMemo, useState } from 'react'
import { materiasUnicas, temasUnicos } from '../lib/cards'
import ConfirmDialog from './ConfirmDialog'

export default function CardList({ cards, onBorrar, onBorrarMateria, onBorrarTema }) {
  // Jerarquía: [{ materia, total, temas: [{ tema, items: [card] }] }]
  const grupos = useMemo(() => {
    return materiasUnicas(cards).map((materia) => {
      const deMateria = cards.filter((c) => c.materia === materia)
      return {
        materia,
        total: deMateria.length,
        temas: temasUnicos(deMateria, null).map((tema) => ({
          tema,
          items: deMateria.filter((c) => c.tema === tema),
        })),
      }
    })
  }, [cards])

  // Confirmación pendiente: { titulo, mensaje, onConfirm } | null
  const [confirmacion, setConfirmacion] = useState(null)

  // Materias/temas expandidos. Todo colapsado al inicio (clave de tema: "materia__tema").
  const [abiertos, setAbiertos] = useState(() => new Set())
  const toggleAbierto = (clave) =>
    setAbiertos((prev) => {
      const next = new Set(prev)
      next.has(clave) ? next.delete(clave) : next.add(clave)
      return next
    })

  const pedirBorrarMateria = (materia, total) =>
    setConfirmacion({
      titulo: `Eliminar la materia "${materia}"`,
      mensaje: `Se eliminarán ${total} tarjeta(s) de esta materia. Esta acción no se puede deshacer.`,
      onConfirm: () => onBorrarMateria(materia),
    })

  const pedirBorrarTema = (materia, tema, count) =>
    setConfirmacion({
      titulo: `Eliminar el tema "${tema}"`,
      mensaje: `Se eliminarán ${count} tarjeta(s) del tema "${tema}" (${materia}). Esta acción no se puede deshacer.`,
      onConfirm: () => onBorrarTema(materia, tema),
    })

  const confirmar = () => {
    confirmacion?.onConfirm()
    setConfirmacion(null)
  }

  if (cards.length === 0) {
    return (
      <section className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-400">
        Todavía no hay tarjetas. Creá una con el formulario o importá un JSON.
      </section>
    )
  }

  const linkBorrar =
    'shrink-0 rounded-md px-2 py-1 text-xs font-medium text-red-500 transition hover:bg-red-50 active:scale-95 dark:text-red-400 dark:hover:bg-red-500/10'

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
      <h2 className="mb-4 text-base font-semibold text-slate-900 dark:text-slate-100">
        Tarjetas guardadas ({cards.length})
      </h2>
      <div className="space-y-5">
        {grupos.map(({ materia, total, temas }) => {
          const mAbierta = abiertos.has(materia)
          return (
            <div key={materia}>
              {/* Encabezado de materia (clic para abrir/cerrar) */}
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-1 dark:border-slate-700">
                <button
                  onClick={() => toggleAbierto(materia)}
                  className="flex min-w-0 flex-1 items-center gap-2 text-left"
                  aria-expanded={mAbierta}
                >
                  <span className="w-3 text-xs text-slate-400 dark:text-slate-500">{mAbierta ? '▾' : '▸'}</span>
                  <h3 className="min-w-0 truncate text-sm font-bold text-indigo-700 dark:text-indigo-400">
                    {materia} <span className="font-normal text-slate-400 dark:text-slate-500">· {total}</span>
                  </h3>
                </button>
                <button onClick={() => pedirBorrarMateria(materia, total)} className={linkBorrar}>
                  Eliminar materia
                </button>
              </div>

              {mAbierta && (
                <div className="space-y-3">
                  {temas.map(({ tema, items }) => {
                    const claveTema = `${materia}__${tema}`
                    const tAbierto = abiertos.has(claveTema)
                    return (
                      <div key={tema}>
                        {/* Encabezado de tema (clic para abrir/cerrar) */}
                        <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                          <button
                            onClick={() => toggleAbierto(claveTema)}
                            className="flex min-w-0 flex-1 items-center gap-2 text-left"
                            aria-expanded={tAbierto}
                          >
                            <span className="w-3 text-xs text-slate-400 dark:text-slate-500">{tAbierto ? '▾' : '▸'}</span>
                            <h4 className="min-w-0 truncate text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                              {tema} <span className="font-normal text-slate-400 dark:text-slate-500">· {items.length}</span>
                            </h4>
                          </button>
                          <button
                            onClick={() => pedirBorrarTema(materia, tema, items.length)}
                            className={linkBorrar}
                          >
                            Eliminar tema
                          </button>
                        </div>

                        {tAbierto && (
                          <ul className="space-y-2">
                            {items.map((c) => (
                              <li
                                key={c.id}
                                className="flex items-start justify-between gap-3 rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-700/40"
                              >
                                <div className="min-w-0">
                                  <p className="truncate text-sm font-medium text-slate-800 dark:text-slate-100">{c.pregunta}</p>
                                  <p className="truncate text-xs text-slate-500 dark:text-slate-400">{c.respuesta}</p>
                                </div>
                                <button onClick={() => onBorrar(c.id)} title="Borrar tarjeta" className={linkBorrar}>
                                  Borrar
                                </button>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )
        })}
      </div>

      <ConfirmDialog
        abierto={confirmacion !== null}
        titulo={confirmacion?.titulo}
        mensaje={confirmacion?.mensaje}
        onConfirmar={confirmar}
        onCancelar={() => setConfirmacion(null)}
      />
    </section>
  )
}
