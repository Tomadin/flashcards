import { useState } from 'react'
import { crearCard, esCardValida } from '../lib/cards'

const VACIO = { materia: '', tema: '', pregunta: '', respuesta: '' }

export default function CardForm({ onAgregar }) {
  const [form, setForm] = useState(VACIO)
  const [error, setError] = useState('')
  const [ok, setOk] = useState(false)

  const set = (campo) => (e) => {
    setForm((f) => ({ ...f, [campo]: e.target.value }))
    setError('')
    setOk(false)
  }

  const onSubmit = (e) => {
    e.preventDefault()
    if (!esCardValida(form)) {
      setError('Completá los cuatro campos antes de agregar la tarjeta.')
      return
    }
    onAgregar([crearCard(form)])
    setForm(VACIO)
    setError('')
    setOk(true)
  }

  const inputCls =
    'w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100 dark:placeholder:text-slate-400'

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
      <h2 className="mb-4 text-base font-semibold text-slate-900 dark:text-slate-100">Nueva tarjeta</h2>
      <form onSubmit={onSubmit} className="space-y-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Materia</label>
            <input className={inputCls} value={form.materia} onChange={set('materia')} placeholder="Cardiología" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Tema</label>
            <input className={inputCls} value={form.tema} onChange={set('tema')} placeholder="Farmacología" />
          </div>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Pregunta (frente)</label>
          <textarea className={`${inputCls} resize-none`} rows={2} value={form.pregunta} onChange={set('pregunta')} placeholder="¿Cuál es...?" />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Respuesta (dorso)</label>
          <textarea className={`${inputCls} resize-none`} rows={2} value={form.respuesta} onChange={set('respuesta')} placeholder="La respuesta es..." />
        </div>

        {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
        {ok && <p className="text-sm text-green-600 dark:text-green-400">✓ Tarjeta agregada.</p>}

        <button
          type="submit"
          className="w-full rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
        >
          Agregar tarjeta
        </button>
      </form>
    </section>
  )
}
