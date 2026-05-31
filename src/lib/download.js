/**
 * Dispara la descarga nativa de un objeto como archivo JSON, sin dependencias.
 * Crea un Blob, un <a download> temporal y libera el objectURL al terminar.
 */
export function descargarJSON(data, filename) {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: 'application/json',
  })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}
