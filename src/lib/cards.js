/**
 * Lógica de dominio de las flashcards: creación, validación e importación.
 * Todas las funciones son puras (no tocan LocalStorage); la persistencia la
 * gestiona useLocalStorage en App.jsx.
 */

const CAMPOS = ['materia', 'tema', 'pregunta', 'respuesta']

function genId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID()
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`
}

/** Crea una flashcard normalizada a partir de campos sueltos. */
export function crearCard({ materia, tema, pregunta, respuesta }) {
  return {
    id: genId(),
    materia: materia.trim(),
    tema: tema.trim(),
    pregunta: pregunta.trim(),
    respuesta: respuesta.trim(),
    createdAt: Date.now(),
  }
}

/** Devuelve true si los 4 campos tienen contenido no vacío. */
export function esCardValida(obj) {
  return (
    obj &&
    typeof obj === 'object' &&
    CAMPOS.every((c) => typeof obj[c] === 'string' && obj[c].trim().length > 0)
  )
}

/** Lista ordenada de materias únicas presentes en las tarjetas. */
export function materiasUnicas(cards) {
  return [...new Set(cards.map((c) => c.materia))].sort((a, b) =>
    a.localeCompare(b, 'es'),
  )
}

/** Lista ordenada de temas únicos para una materia (o de todas si materia es null). */
export function temasUnicos(cards, materia) {
  const filtradas = materia ? cards.filter((c) => c.materia === materia) : cards
  return [...new Set(filtradas.map((c) => c.tema))].sort((a, b) =>
    a.localeCompare(b, 'es'),
  )
}

/**
 * Parsea texto JSON de importación masiva.
 * Espera un Array<{materia, tema, pregunta, respuesta}>.
 * @returns {{ok: boolean, cards: object[], errores: string[]}}
 */
export function parseImport(text) {
  let data
  try {
    data = JSON.parse(text)
  } catch {
    return { ok: false, cards: [], errores: ['El texto no es un JSON válido.'] }
  }

  if (!Array.isArray(data)) {
    return {
      ok: false,
      cards: [],
      errores: ['El JSON debe ser un arreglo de tarjetas (Array).'],
    }
  }

  const cards = []
  const errores = []

  data.forEach((item, i) => {
    if (esCardValida(item)) {
      cards.push(crearCard(item))
    } else {
      errores.push(`Tarjeta #${i + 1}: faltan campos o están vacíos (${CAMPOS.join(', ')}).`)
    }
  })

  return { ok: cards.length > 0, cards, errores }
}

/** Clave única de una tarjeta para deduplicar (pregunta + respuesta normalizadas). */
export function claveCard(c) {
  return `${c.pregunta.trim().toLowerCase()}|${c.respuesta.trim().toLowerCase()}`
}

/**
 * Fusiona tarjetas entrantes con las existentes evitando duplicados.
 * Descarta las entrantes cuya clave ya existe y también las repetidas dentro
 * del propio lote.
 * @returns {{unicas: object[], duplicados: number}}
 */
export function fusionarCards(existentes, entrantes) {
  const vistos = new Set(existentes.map(claveCard))
  const unicas = []
  let duplicados = 0
  for (const c of entrantes) {
    const k = claveCard(c)
    if (vistos.has(k)) {
      duplicados++
      continue
    }
    vistos.add(k)
    unicas.push(c)
  }
  return { unicas, duplicados }
}

/** Reduce las tarjetas al formato original compatible con la importación. */
export function toExportable(cards) {
  return cards.map(({ materia, tema, pregunta, respuesta }) => ({
    materia,
    tema,
    pregunta,
    respuesta,
  }))
}

/**
 * Mezcla un arreglo con Fisher–Yates (no muta el original).
 * Si hay 2 o más elementos, garantiza que el resultado sea distinto al
 * arreglo recibido (reintenta hasta lograr un cambio visible), para que
 * "Barajar" siempre tenga efecto perceptible.
 */
export function barajar(arr) {
  if (arr.length < 2) return [...arr]

  let copia
  let intentos = 0
  do {
    copia = [...arr]
    for (let i = copia.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[copia[i], copia[j]] = [copia[j], copia[i]]
    }
    intentos++
  } while (intentos < 12 && copia.every((el, i) => el === arr[i]))

  return copia
}
