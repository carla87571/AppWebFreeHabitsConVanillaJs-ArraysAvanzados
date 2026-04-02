// ============================================================
// FILTROS REACTIVOS CON OBSERVER PATTERN — Explicación completa
// Proyecto: FreeHabits / app.js
// ============================================================

// ------------------------------------------------------------
// ¿QUÉ PROBLEMA RESUELVE ESTA IMPLEMENTACIÓN?
// ------------------------------------------------------------
// Sin filtros reactivos, cada vez que el usuario aplica un filtro,
// tendrías que llamar manualmente a renderHabits() en cada lugar
// donde el estado cambie.
//
// Con el Observer Pattern, el render ocurre AUTOMÁTICAMENTE cuando
// el estado de filtros cambia, sin que ningún otro código lo tenga
// que "avisar".

// ============================================================
// LAS TRES PIEZAS Y CÓMO SE CONECTAN
// ============================================================

// ------------------------------------------------------------
// PIEZA 1: FilterState — el "sujeto observable" (el que avisa)
// ------------------------------------------------------------
// Es la clase que guarda el estado actual de los filtros.
// Cuando el estado cambia, avisa a todos los que se hayan suscrito.
//
// Analogía: es como una emisora de radio.
// Cuando cambia algo (setFilters), transmite (#notify)
// a todos los que estén sintonizados (#observers).

class FilterState {
  #filters = {
    frequency: 'all',    // filtra por frecuencia: 'all' | 'daily' | 'weekly'
    streakStatus: 'all', // filtra por estado de racha: 'all' | 'active' | 'inactive'
    minStreak: 0,        // filtra por racha mínima: número >= 0
    search: '',          // filtra por texto en el nombre del hábito
  };

  #observers = []; // lista de funciones "suscritas" que quieren ser avisadas

  get filters() {
    return { ...this.#filters }; // devuelve una copia para no exponer el estado interno
  }

  // Cualquier función que quiera reaccionar a cambios se registra aquí
  subscribe(observer) {
    this.#observers.push(observer); // guarda quién quiere ser avisado
  }

  // Privado: recorre todos los observadores y los ejecuta
  #notify() {
    this.#observers.forEach(fn => fn(this.filters)); // avisa a todos con el estado actual
  }

  // Actualiza el estado y dispara la cadena de reacción
  setFilters(newFilters) {
    this.#filters = { ...this.#filters, ...newFilters };
    this.#notify(); // <-- CLAVE: sin esta línea, nada reaccionaría
  }
}

// ------------------------------------------------------------
// PIEZA 2: Las suscripciones — los "observadores" (los que escuchan)
// ------------------------------------------------------------
// En el proyecto hay DOS suscriptores:

// Suscriptor 1 — en la capa de vista (nivel global, app.js ~línea 548)
// Se ejecuta cada vez que los filtros cambian y re-dibuja la lista de hábitos.
filterState.subscribe((filters) => {
  console.log('Filtros actualizados:', filters);
  renderHabits(); // reacciona automáticamente al cambio de estado
});

// Suscriptor 2 — dentro del constructor de HabitService (app.js ~línea 479)
// El propio servicio también se suscribe para poder reaccionar internamente.
class HabitService {
  constructor(repository, filterState) {
    // this.#repository = repository;
    // this.#filterState = filterState;
    // this.#filterState.subscribe(this.filteredHabits.bind(this)); // también suscrito
  }
}

// Flujo cuando setFilters se llama:
//   setFilters() → #notify() dispara → ambas funciones se ejecutan → UI actualizada

// ------------------------------------------------------------
// PIEZA 3: El formulario — el "disparador" (el que cambia el estado)
// ------------------------------------------------------------
// El formulario NO filtra nada directamente.
// Solo actualiza el estado de FilterState. El resto ocurre solo.

document.getElementById('filterForm').addEventListener('submit', (e) => {
  e.preventDefault(); // evita que el browser recargue la página (comportamiento nativo)

  // FormData captura automáticamente todos los campos con atributo [name]
  const form = new FormData(e.target);

  // Convierte el FormData a un objeto plano { filterFrequency: 'daily', ... }
  const values = Object.fromEntries(form.entries());

  filterState.setFilters(values); // <-- aquí se activa TODA la cadena reactiva
  closeModal('filterModal');
});

// ============================================================
// EL FLUJO COMPLETO DE PRINCIPIO A FIN
// ============================================================
//
//  Usuario hace clic en "Aplicar Filtro"
//            ↓
//  filterForm dispara evento submit
//            ↓
//  e.preventDefault() evita recarga de página
//            ↓
//  FormData captura los campos del formulario
//            ↓
//  filterState.setFilters({ frequency, streakStatus, minStreak, search })
//            ↓
//  FilterState actualiza #filters y llama a #notify()
//            ↓
//  #notify recorre #observers y ejecuta cada función suscrita
//            ↓
//  renderHabits() se ejecuta automáticamente
//            ↓
//  renderHabits llama a habitService.listFilteredHabits()
//            ↓
//  listFilteredHabits lee el estado actual de filtros y aplica #applyFilters()
//            ↓
//  La UI muestra solo los hábitos que pasan los filtros

// ============================================================
// LO QUE FALTA COMPLETAR: el motor multicriterio (#applyFilters)
// ============================================================
// En app.js, #applyFilters actualmente devuelve todos los hábitos sin filtrar:
//
//   #applyFilters(habits, filters) {
//     return habits; // ← pendiente de implementar
//   }
//
// El engine multicriterio completo quedaría así:

class HabitServiceConFiltros {
  listFilteredHabits() {
    //const habits = this.#repository.list();
    //return this.#applyFilters(habits, this.#filterState.filters);
  }

  #applyFilters(habits, filters) {
    return habits
      // Criterio 1: frecuencia ('all' deja pasar todo)
      .filter(h =>
        filters.frequency !== 'all' ? h.frequency === filters.frequency : true
      )
      // Criterio 2: estado de racha (activa = streak > 0, inactiva = streak === 0)
      .filter(h => {
        if (filters.streakStatus === 'all') return true;
        const streak = h.calculateStreak();
        return filters.streakStatus === 'active' ? streak > 0 : streak === 0;
      })
      // Criterio 3: racha mínima (descarta si la racha es menor al umbral)
      .filter(h =>
        filters.minStreak > 0 ? h.calculateStreak() >= Number(filters.minStreak) : true
      )
      // Criterio 4: búsqueda por texto (include en el nombre, sin importar mayúsculas)
      .filter(h =>
        filters.search
          ? h.name.toLowerCase().includes(filters.search.toLowerCase())
          : true
      );
  }
}

// ============================================================
// ¿POR QUÉ USAR OBSERVER Y NO UN SIMPLE if/llamada directa?
// ============================================================
//
//  SIN Observer Pattern              CON Observer Pattern
//  ─────────────────────────────     ──────────────────────────────────
//  Hay que llamar renderHabits()     renderHabits() se llama solo
//  manualmente en cada lugar que     en cuanto cambia el estado
//  modifique los filtros
//
//  Si añades otro lugar que          Solo te suscribes una vez y
//  modifique filtros, tienes que     reacciona sin importar de dónde
//  acordarte de añadir el render     venga el cambio
//  ahí también
//
//  El formulario sabe demasiado      El formulario solo conoce
//  (tiene que conocer el render)     filterState, no sabe nada del render
//
// CONCLUSIÓN:
// El patrón desacopla QUIÉN cambia el estado de QUIÉN reacciona al cambio.
// Esto hace el código más fácil de mantener y escalar.
