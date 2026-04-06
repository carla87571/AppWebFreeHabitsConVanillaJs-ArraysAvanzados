# FreeHabits 🎯

Una aplicación web progresiva (PWA) para crear hábitos, registrar check-ins diarios o semanales y visualizar tus rachas para mantener la constancia.

## 🌐 Demo

[https://freehabits.website](https://freehabits.website)

## ✨ Características

- 📝 Crear hasta 5 hábitos personalizados
- 📅 Registrar check-ins diarios o semanales
- 🔥 Visualizar rachas actuales
- 📊 Tablero mensual para seguimiento
- 📱 Instalable como PWA
- 💾 Datos guardados localmente en el navegador

## 🛠️ Tecnologías

- HTML5
- CSS3
- JavaScript (Vanilla)
- PWA (Progressive Web App)
- Chart.js (gráfico de barras)

## 🚀 Instalación

1. Clona el repositorio:

```bash
git clone https://github.com/gndx/freehabits.website.git
```

2. Abre `index.html` en tu navegador o usa un servidor local:

```bash
npx serve .
```

## 🆕 Cambios realizados (Arrays Avanzados)

### 1. `filter` — tablero mensual con hábitos filtrados
`listFilteredHabits()` aplica `Array.filter()` para mostrar solo los hábitos que cumplen los criterios del modal de filtro (frecuencia, estado de racha, racha mínima y búsqueda por nombre).

### 2. `reduce` — estadísticas del dashboard en una sola pasada
`getDashboardStats()` usa `reduce` para calcular en un único recorrido: total de hábitos, total de check-ins, racha total acumulada, racha máxima y hábitos activos. Esto es más eficiente que combinar `filter` + `map` + `length` por separado.

### 3. `reduce` — histograma de check-ins por día de la semana
`getCheckInsByDayOfWeek()` usa `flatMap` para aplanar todos los logs de todos los hábitos en un único array, y luego `reduce` para construir el histograma `{ Lunes: N, Martes: N, ... }` en una sola pasada. Se corrigió el mapeo de días: JS devuelve `0=Domingo`, por lo que la conversión es `jsDay = (indexOf + 1) % 7`.

### 4. `map` + `join` — exportación a CSV
`exportHabitsToCSV()` usa `map` para transformar cada hábito en una fila `nombre,frecuencia,count` y `join('\n')` para unirlas en el contenido del archivo. Se genera un `Blob` y se descarga sin librerías externas.

### 5. `flatMap` — aplanado de logs de múltiples hábitos
`habits.flatMap(habit => habit.getLogs())` obtiene todos los check-ins de todos los hábitos en un solo array, equivalente a `map` + `flat(1)`, pero en una sola operación.

### 6. `Set` — eliminación de duplicados
`new Set(array)` elimina duplicados de primitivos (strings, números). Limitación: no compara objetos por contenido, solo por referencia. Para objetos se usa `reduce` con `find`.

### 7. Filtros reactivos — Observer Pattern
`FilterState` implementa el patrón Observer:
- `subscribe(fn)` registra funciones observadoras.
- `setFilters(newFilters)` actualiza el estado y llama a `#notify()`.
- `#notify()` ejecuta todos los suscriptores automáticamente.

Sin `notify()`, el estado cambia pero los renders no se actualizan.

### 8. Persistencia con localStorage — Repository Pattern
`LocalStorageHabitRepository` encapsula toda la lógica de `localStorage`:
- `toJSON()` convierte instancias de `Habit` a objetos planos antes de `JSON.stringify`.
- `Habit.fromJSON()` reconstruye instancias desde el JSON guardado.
- `InMemoryHabitRepository` permite usar la misma interfaz sin persistencia (útil para tests).

### 9. Gráfico con colores por barra — Chart.js
`renderCheckInsByDayOfWeek()` crea un gráfico de barras con Chart.js donde cada barra tiene un color diferente pasando un array a `backgroundColor`:

```js
backgroundColor: [
  'rgba(255, 99, 132, 0.7)',
  'rgba(255, 159, 64, 0.7)',
  'rgba(255, 205, 86, 0.7)',
  'rgba(75, 192, 192, 0.7)',
  'rgba(54, 162, 235, 0.7)',
  'rgba(153, 102, 255, 0.7)',
  'rgba(201, 203, 207, 0.7)',
]
```

### 10. Sistema de rachas por estrategia — Strategy Pattern
Tres calculadoras intercambiables (`DailyStreakCalculator`, `WeeklyStreakCalculator`, `MonthlyStreakCalculator`) implementan el mismo método `calculate(habit, logs, today)`. `Habit.calculateStreak()` selecciona la correcta según `habit.frequency` sin condicionales en el código cliente.

## 📄 Licencia

Este proyecto está bajo la Licencia MIT.

## 👤 Autor

**Oscar Barajas (GNDX)**

- Website: [gndx.dev](https://gndx.dev)
- GitHub: [@gndx](https://github.com/gndx)

---

## 📚 Notas de Estudio

- [notas.md](notas.md) — Mapa de métodos de arrays en JavaScript: cuáles mutan el array original y cuáles no.
- [01-explicacionFiltrosReactivos.js](01-explicacionFiltrosReactivos.js) — Explicación detallada del Observer Pattern aplicado a `FilterState`.
- [02-explicacionLocalStorage.js](02-explicacionLocalStorage.js) — Explicación del Repository Pattern con `localStorage`.

Made with ♥ in Medellín, Colombia
