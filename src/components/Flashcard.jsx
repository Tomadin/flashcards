export default function Flashcard({ card, flipped, onFlip }) {
  return (
    <div className="flip-perspective h-72 w-full select-none sm:h-80">
      <button
        type="button"
        onClick={onFlip}
        className={`flip-inner block h-full w-full text-left ${flipped ? 'is-flipped' : ''}`}
        aria-label="Voltear tarjeta"
      >
        {/* Frente: pregunta */}
        <div className="flip-face items-center justify-center rounded-2xl border border-slate-200 bg-white p-6 shadow-md dark:border-slate-700 dark:bg-slate-800">
          <span className="absolute left-1/2 top-4 max-w-[calc(100%-2rem)] -translate-x-1/2 truncate rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-medium text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
            {card.materia} · {card.tema}
          </span>
          <p className="text-center text-lg font-semibold text-slate-900 dark:text-slate-100 sm:text-xl">
            {card.pregunta}
          </p>
          <span className="absolute bottom-4 text-xs text-slate-400 dark:text-slate-500">
            Clic para ver la respuesta
          </span>
        </div>

        {/* Dorso: respuesta */}
        <div className="flip-face flip-face--back items-center justify-center rounded-2xl border border-indigo-200 bg-indigo-600 p-6 text-white shadow-md">
          <span className="absolute left-4 top-4 rounded-full bg-white/20 px-2 py-0.5 text-xs font-medium">
            Respuesta
          </span>
          <p className="text-center text-base font-medium sm:text-lg">{card.respuesta}</p>
          <span className="absolute bottom-4 text-xs text-indigo-200">
            Clic para volver a la pregunta
          </span>
        </div>
      </button>
    </div>
  )
}
