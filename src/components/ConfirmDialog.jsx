import { useEffect } from 'react'

/**
 * Diálogo modal de confirmación para acciones destructivas.
 * Se cierra con Escape, con el botón Cancelar o al hacer clic fuera de la tarjeta.
 */
export default function ConfirmDialog({ abierto, titulo, mensaje, onConfirmar, onCancelar }) {
  useEffect(() => {
    if (!abierto) return
    const onKey = (e) => e.key === 'Escape' && onCancelar()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [abierto, onCancelar])

  if (!abierto) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 dark:bg-black/60"
      onClick={onCancelar}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full max-w-sm rounded-xl bg-white p-5 shadow-xl dark:bg-slate-800"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">{titulo}</h3>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{mensaje}</p>
        <div className="mt-5 flex justify-end gap-2">
          <button
            onClick={onCancelar}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 active:scale-95 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600"
          >
            Cancelar
          </button>
          <button
            onClick={onConfirmar}
            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700 active:scale-95"
          >
            Eliminar
          </button>
        </div>
      </div>
    </div>
  )
}
