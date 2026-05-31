import { useState } from 'react'
import CardForm from './CardForm'
import JsonImport from './JsonImport'
import CardList from './CardList'
import ExportPanel from './ExportPanel'

export default function CreateView({ cards, setCards }) {
  const [mostrarExport, setMostrarExport] = useState(false)

  const agregarCards = (nuevas) => {
    setCards((prev) => [...nuevas, ...prev])
  }

  const borrarCard = (id) => {
    setCards((prev) => prev.filter((c) => c.id !== id))
  }

  const borrarMateria = (materia) => {
    setCards((prev) => prev.filter((c) => c.materia !== materia))
  }

  const borrarTema = (materia, tema) => {
    setCards((prev) => prev.filter((c) => !(c.materia === materia && c.tema === tema)))
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2">
        <CardForm onAgregar={agregarCards} />
        <JsonImport cards={cards} onImportar={agregarCards} />
      </div>

      {/* Exportar y compartir (colapsable) */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800">
        <button
          onClick={() => setMostrarExport((v) => !v)}
          className="flex w-full items-center justify-between px-5 py-4 text-left"
        >
          <span className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-slate-100">
            📤 Exportar y compartir
          </span>
          <span className="text-sm text-slate-400 dark:text-slate-500">{mostrarExport ? '▾' : '▸'}</span>
        </button>
        {mostrarExport && (
          <div className="border-t border-slate-100 p-5 dark:border-slate-700">
            {cards.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                No hay tarjetas para exportar todavía.
              </p>
            ) : (
              <ExportPanel cards={cards} />
            )}
          </div>
        )}
      </div>

      <CardList
        cards={cards}
        onBorrar={borrarCard}
        onBorrarMateria={borrarMateria}
        onBorrarTema={borrarTema}
      />
    </div>
  )
}
