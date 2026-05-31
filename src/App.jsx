import { useEffect, useState } from 'react'
import { useLocalStorage } from './hooks/useLocalStorage'
import { crearCard, fusionarCards } from './lib/cards'
import CreateView from './components/CreateView'
import StudyView from './components/StudyView'
import seedData from '../flashcards_pbe1.json'

const STORAGE_KEY = 'flashcards:v1'
const SEED_KEY = 'flashcards:seed'
const SEED_VERSION = 'pbe1-v1' // subir esta versión si cambia el JSON base

export default function App() {
  const [cards, setCards] = useLocalStorage(STORAGE_KEY, [])
  const [vista, setVista] = useState('estudiar') // 'crear' | 'estudiar'

  // Tema claro/oscuro. El valor inicial lo deja listo el script de index.html
  // (aplica la clase 'dark' al <html> antes del render), así no hay parpadeo.
  const [theme, setTheme] = useState(() =>
    document.documentElement.classList.contains('dark') ? 'dark' : 'light',
  )

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', theme === 'dark')
    try {
      localStorage.setItem('flashcards:theme', theme)
    } catch {
      /* ignora cuotas/modo privado */
    }
  }, [theme])

  const esOscuro = theme === 'dark'

  // Carga las tarjetas base una sola vez (por versión de semilla), sin duplicar
  // ni pisar las tarjetas que el usuario haya creado o importado a mano.
  useEffect(() => {
    if (localStorage.getItem(SEED_KEY) === SEED_VERSION) return
    setCards((prev) => {
      const { unicas } = fusionarCards(prev, seedData.map(crearCard))
      return [...prev, ...unicas]
    })
    localStorage.setItem(SEED_KEY, SEED_VERSION)
  }, [setCards])

  const tabs = [
    { id: 'estudiar', label: '📚 Estudiar' },
    { id: 'crear', label: '✏️ Crear' },
  ]

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 dark:bg-slate-900 dark:text-slate-200">
      <header className="border-b border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3">
          <h1 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-slate-100 sm:text-lg">
            <span>🧠</span> Flashcards
            <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-medium text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
              {cards.length} {cards.length === 1 ? 'tarjeta' : 'tarjetas'}
            </span>
          </h1>
          <div className="flex items-center gap-2">
            <nav className="flex gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-700">
              {tabs.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setVista(t.id)}
                  className={`rounded-md px-3 py-1.5 text-sm font-medium transition ${
                    vista === t.id
                      ? 'bg-white text-indigo-700 shadow-sm dark:bg-slate-800 dark:text-indigo-300'
                      : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </nav>
            <button
              onClick={() => setTheme(esOscuro ? 'light' : 'dark')}
              aria-label={esOscuro ? 'Activar modo claro' : 'Activar modo oscuro'}
              title={esOscuro ? 'Modo claro' : 'Modo oscuro'}
              className="rounded-lg border border-slate-300 bg-white p-2 text-base leading-none shadow-sm transition hover:bg-slate-50 active:scale-95 dark:border-slate-600 dark:bg-slate-700 dark:hover:bg-slate-600"
            >
              {esOscuro ? '☀️' : '🌙'}
            </button>

            {/* Crédito del autor: leyenda al pasar el mouse (o al enfocar). */}
            <div className="group relative flex items-center">
              <button
                type="button"
                aria-label="Acerca de la app"
                className="rounded-lg border border-slate-300 bg-white p-2 text-base leading-none shadow-sm transition hover:bg-slate-50 active:scale-95 dark:border-slate-600 dark:bg-slate-700 dark:hover:bg-slate-600"
              >
                💜
              </button>
              <span
                role="tooltip"
                className="pointer-events-none absolute right-0 top-full z-50 mt-2 w-60 rounded-lg bg-slate-900 px-3 py-2 text-center text-xs font-medium text-white opacity-0 shadow-lg transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100 dark:bg-slate-950"
              >
                Desarrollado por Brian Tomadin en una noche con musiquita y buena compañía
              </span>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-6">
        {vista === 'estudiar' ? (
          <StudyView cards={cards} onIrACrear={() => setVista('crear')} />
        ) : (
          <CreateView cards={cards} setCards={setCards} />
        )}
      </main>

      <footer className="pb-8 text-center text-xs text-slate-400 dark:text-slate-500">
        Tus tarjetas se guardan en este navegador (LocalStorage).
      </footer>
    </div>
  )
}
