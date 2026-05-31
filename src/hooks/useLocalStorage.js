import { useEffect, useState } from 'react'

/**
 * Estado de React sincronizado con LocalStorage.
 * Lee el valor inicial desde la clave indicada y persiste en cada cambio.
 * Si el JSON guardado está corrupto, cae al valor por defecto sin romper la app.
 *
 * @param {string} key   Clave de LocalStorage.
 * @param {*} initialValue Valor por defecto si no hay nada guardado.
 */
export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const stored = window.localStorage.getItem(key)
      return stored !== null ? JSON.parse(stored) : initialValue
    } catch (error) {
      console.warn(`No se pudo leer "${key}" de LocalStorage:`, error)
      return initialValue
    }
  })

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value))
    } catch (error) {
      console.warn(`No se pudo guardar "${key}" en LocalStorage:`, error)
    }
  }, [key, value])

  return [value, setValue]
}
