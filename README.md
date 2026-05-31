# 🧠 Flashcards

App web ligera (SPA) para estudiar con tarjetas de pregunta/respuesta. Pensada para
preparar exámenes: cargás tus tarjetas, las filtrás por materia/tema y las repasás
volteándolas. Todo se guarda en tu navegador, así que no perdés nada al cerrarlo.

## Stack

- **React + Vite** — interfaz y build rápido.
- **Tailwind CSS v4** — estilos.
- **LocalStorage** — persistencia local (sin servidor ni cuentas).

## Cómo correrla

Necesitás [Node.js](https://nodejs.org) 18 o superior.

```bash
npm install      # instala dependencias (solo la primera vez)
npm run dev      # abre el servidor de desarrollo
```

Luego abrí en el navegador la dirección que muestra la terminal (normalmente
`http://localhost:5173`).

Para generar la versión optimizada: `npm run build` (queda en `dist/`).

## Cómo se usa

### 📚 Estudiar
- Elegí **materia** y **tema** para filtrar el mazo (o dejá "Todas").
- **🔀 Barajar** mezcla el orden; volvé a tocarlo para re-barajar.
- Hacé clic en la tarjeta (o el botón **Voltear**) para ver la respuesta.
- Navegá con **← Anterior / Siguiente →** y seguí tu avance en la barra de progreso.
- Atajos de teclado: `←` / `→` para navegar, barra espaciadora para voltear.

### ✏️ Crear
- **Formulario manual:** completá materia, tema, pregunta y respuesta.
- **Importar JSON:** pegá un arreglo de tarjetas o subí un archivo `.json`.
- Abajo ves todas las tarjetas guardadas, agrupadas por materia, y podés borrarlas.

## Formato del JSON de importación

Un arreglo de objetos con estos cuatro campos (todos obligatorios):

```json
[
  {
    "materia": "Cardiología",
    "tema": "Farmacología",
    "pregunta": "¿Fármaco de elección en la TSV paroxística estable?",
    "respuesta": "Adenosina IV en bolo rápido."
  }
]
```

Hay un archivo de ejemplo en [`src/data/ejemplo.json`](src/data/ejemplo.json). Las
entradas que no tengan los cuatro campos completos se descartan y se reportan al importar.
