# 📚 Notas: Métodos de Arrays en JavaScript

## Mapa de Métodos — Mutan vs No Mutan el Array Original

| Nombre del Método | Retorna | Muta el Array Original | Uso Principal |
|---|---|---|---|
| `push()` | Nuevo length | ✅ Sí | Agregar uno o más elementos al final |
| `pop()` | Elemento eliminado | ✅ Sí | Eliminar y obtener el último elemento |
| `shift()` | Elemento eliminado | ✅ Sí | Eliminar y obtener el primer elemento |
| `unshift()` | Nuevo length | ✅ Sí | Agregar uno o más elementos al inicio |
| `splice()` | Array con elementos eliminados | ✅ Sí | Agregar, eliminar o reemplazar elementos en posición específica |
| `sort()` | El mismo array ordenado | ✅ Sí | Ordenar los elementos del array |
| `reverse()` | El mismo array invertido | ✅ Sí | Invertir el orden de los elementos |
| `fill()` | El mismo array modificado | ✅ Sí | Rellenar posiciones con un valor estático |
| `copyWithin()` | El mismo array modificado | ✅ Sí | Copiar parte del array dentro de sí mismo |
| `map()` | Nuevo array | ❌ No | Transformar cada elemento y obtener un nuevo array |
| `filter()` | Nuevo array | ❌ No | Filtrar elementos que cumplan una condición |
| `reduce()` | Valor acumulado | ❌ No | Reducir el array a un único valor |
| `reduceRight()` | Valor acumulado | ❌ No | Igual que `reduce()` pero de derecha a izquierda |
| `forEach()` | `undefined` | ❌ No | Iterar sobre cada elemento sin retornar nuevo array |
| `find()` | Primer elemento encontrado o `undefined` | ❌ No | Obtener el primer elemento que cumpla una condición |
| `findIndex()` | Índice o `-1` | ❌ No | Obtener el índice del primer elemento que cumpla una condición |
| `findLast()` | Último elemento encontrado o `undefined` | ❌ No | Obtener el último elemento que cumpla una condición |
| `findLastIndex()` | Índice o `-1` | ❌ No | Obtener el índice del último elemento que cumpla una condición |
| `some()` | `boolean` | ❌ No | Verificar si al menos un elemento cumple una condición |
| `every()` | `boolean` | ❌ No | Verificar si todos los elementos cumplen una condición |
| `includes()` | `boolean` | ❌ No | Verificar si el array contiene un valor específico |
| `indexOf()` | Índice o `-1` | ❌ No | Obtener el índice de la primera ocurrencia de un valor |
| `lastIndexOf()` | Índice o `-1` | ❌ No | Obtener el índice de la última ocurrencia de un valor |
| `slice()` | Nuevo array | ❌ No | Extraer una porción del array |
| `concat()` | Nuevo array | ❌ No | Unir dos o más arrays |
| `flat()` | Nuevo array | ❌ No | Aplanar arrays anidados |
| `flatMap()` | Nuevo array | ❌ No | Mapear y luego aplanar un nivel |
| `join()` | `string` | ❌ No | Unir todos los elementos en un string |
| `toString()` | `string` | ❌ No | Convertir el array a string separado por comas |
| `keys()` | Iterator de índices | ❌ No | Obtener un iterador con los índices del array |
| `values()` | Iterator de valores | ❌ No | Obtener un iterador con los valores del array |
| `entries()` | Iterator de pares `[índice, valor]` | ❌ No | Obtener un iterador con pares índice/valor |
| `from()` | Nuevo array | ❌ No | Crear un array desde un iterable o array-like |
| `of()` | Nuevo array | ❌ No | Crear un array con los argumentos dados |
| `isArray()` | `boolean` | ❌ No | Verificar si un valor es un array |
| `at()` | Elemento o `undefined` | ❌ No | Acceder a un elemento por índice (admite negativos) |
| `toSorted()` | Nuevo array | ❌ No | Ordenar sin mutar el original (ES2023) |
| `toReversed()` | Nuevo array | ❌ No | Invertir sin mutar el original (ES2023) |
| `toSpliced()` | Nuevo array | ❌ No | Splicing sin mutar el original (ES2023) |
| `with()` | Nuevo array | ❌ No | Reemplazar un elemento por índice sin mutar el original (ES2023) |

---

> **Regla general:** Si el método devuelve el **mismo array** o modifica elementos internos, es probable que mute. Si devuelve un **nuevo array** u otro tipo de valor, generalmente no muta.
