// =============================================================================
// EXPLICACIÓN: LocalStorage con el Repository Pattern
// Clase de Platzi: "LocalStorage con AI: repository pattern sin código basura"
// =============================================================================

// -----------------------------------------------------------------------------
// ¿QUÉ ES LOCALSTORAGE?
// -----------------------------------------------------------------------------
// localStorage es una API del navegador que permite guardar datos como texto
// (strings) de forma persistente. Significa que los datos sobreviven aunque
// cierres la pestaña o el navegador.
//
// Solo puede guardar STRINGS. No puede guardar objetos directamente.
// Por eso se usan JSON.stringify() para convertir objetos a string al guardar,
// y JSON.parse() para convertir el string de vuelta a objeto al leer.
//
// Sus métodos principales:
//   localStorage.setItem('clave', 'valor')  → guarda
//   localStorage.getItem('clave')           → lee (devuelve null si no existe)
//   localStorage.removeItem('clave')        → elimina una clave
//   localStorage.clear()                    → borra todo


// -----------------------------------------------------------------------------
// ¿QUÉ ES EL REPOSITORY PATTERN?
// -----------------------------------------------------------------------------
// Es un patrón de diseño donde toda la lógica de acceso a datos (guardar,
// leer, borrar) vive en una sola clase llamada "repositorio".
//
// El resto del código (servicios, UI) NO habla directamente con localStorage.
// Solo habla con el repositorio. Esto tiene dos ventajas enormes:
//
//   1. Si mañana cambias de localStorage a una base de datos o una API,
//      solo cambias el repositorio. El resto del código no se toca.
//
//   2. Toda la lógica de persistencia está en un solo lugar, no esparcida
//      por todo el código (eso sería "código basura").
//
// Ejemplo visual (arquitectura actualizada):
//
//   UI / HabitService
//        │
//        ▼
//   HabitRepository  ← contrato base (interfaz)
//        │
//        ├── InMemoryHabitRepository   (solo memoria, para tests)
//        │
//        └── LocalStorageHabitRepository  ← el que usa la app en producción
//                  │
//                  ▼
//            localStorage (navegador)


// -----------------------------------------------------------------------------
// EL PROBLEMA: localStorage solo guarda strings, pero tenemos CLASES
// -----------------------------------------------------------------------------
// Nuestros hábitos son instancias de la clase Habit, que tiene:
//   - Propiedades privadas (#name, #frequency, #id, #createdAt)
//   - Un objeto LogTracker interno que guarda los check-ins
//   - Métodos como calculateStreak(), registerCheckIn(), etc.
//
// Si intentáramos hacer localStorage.setItem('habit', habit) directamente,
// perdería toda esa información. Necesitamos un proceso de dos pasos:
//
//   GUARDAR:  Objeto Habit  →  objeto plano JS  →  JSON string  →  localStorage
//   LEER:     localStorage  →  JSON string  →  objeto plano JS  →  objeto Habit


// =============================================================================
// PASO A PASO DE LA IMPLEMENTACIÓN EN app.js
// =============================================================================


// -----------------------------------------------------------------------------
// PASO 1: toJSON() — convertir un Habit a objeto plano
// -----------------------------------------------------------------------------
// Se agrega el método toJSON() a la clase Habit.
// Su trabajo es extraer todos los datos importantes y devolverlos como un
// objeto JavaScript normal (sin métodos, sin clases, solo datos).

class Habit {
  // ...propiedades privadas...

  toJSON() {
    return {
      type: 'Habit',        // ← marca para saber qué clase reconstruir después
      //id: this.#id,
      //name: this.#name,
      //frequency: this.#frequency,
      //createdAt: this.#createdAt,
      //logs: this.getLogs(), // ← array de fechas de check-in ["2026-03-01", ...]
    };
  }
}

// Resultado de llamar habit.toJSON():
// {
//   type: "Habit",
//   id: 1711234567890,
//   name: "Meditar",
//   frequency: "daily",
//   createdAt: "2026-03-01T10:00:00.000Z",
//   logs: ["2026-03-01", "2026-03-02", "2026-03-03"]
// }
//
// Este objeto SÍ se puede convertir a string con JSON.stringify().


// -----------------------------------------------------------------------------
// PASO 2: fromJSON() — reconstruir un Habit desde el objeto plano
// -----------------------------------------------------------------------------
// Es el proceso inverso. Recibe el objeto plano que viene de localStorage
// y crea una instancia real de Habit con todos sus métodos.
//
// Se implementa como método estático porque se llama sin tener un objeto
// todavía. Es una "fábrica": recibe datos, devuelve un objeto nuevo.

class Habit {
  // El constructor acepta un tercer parámetro opcional: _restore
  // Si viene con datos, los usa en vez de crear valores nuevos.
  constructor(name, frequency, _restore = null) {
    /*this.#id        = _restore ? _restore.id        : Habit.createId();*/
    /*this.#createdAt = _restore ? _restore.createdAt : new Date().toISOString();*/
    /*this.#tracker   = new LogTracker();*/

    // Recarga los check-ins guardados
    if (_restore?.logs) {
      /*_restore.logs.forEach((date) => this.#tracker.addLog(date));*/
    }
  }

  static fromJSON(data) {
    // Si el dato tiene type 'TimedHabit', delega a esa clase
    if (data.type === 'TimedHabit') {
      return TimedHabit.fromJSON(data);
    }
    // Crea un Habit pasando los datos guardados como tercer argumento
    return new Habit(data.name, data.frequency, {
      id:        data.id,
      createdAt: data.createdAt,
      logs:      data.logs,
    });
  }
}

// ¿Por qué _restore tiene guión bajo?
// Convención: el guión bajo indica que es un parámetro "interno/privado",
// no pensado para uso externo. Es solo para la reconstrucción desde localStorage.


// -----------------------------------------------------------------------------
// PASO 3: El repositorio maneja localStorage de forma transparente
// -----------------------------------------------------------------------------
// La clase InMemoryHabitRepository recibe dos responsabilidades nuevas:
//   - Al INICIAR: cargar los datos de localStorage (método #load)
//   - Al CAMBIAR algo: guardar en localStorage (método #persist)
//
// El resto del código no sabe ni le importa que existe localStorage.

class InMemoryHabitRepository {
  static #STORAGE_KEY = 'habits_data'; // clave usada en localStorage
  #habits = [];

  // Al crear el repositorio, se cargan automáticamente los datos guardados
  constructor() {
    this.#load();
  }

  // Lee localStorage y reconstruye los objetos Habit
  #load() {
    try {
      /*const stored = localStorage.getItem(InMemoryHabitRepository.#STORAGE_KEY);*/
      if (stored) {
        const parsed = JSON.parse(stored);                  // string → array de objetos planos
        this.#habits = parsed.map((data) => Habit.fromJSON(data)); // objetos planos → instancias Habit
      }
    } catch {
      this.#habits = []; // si hay error (datos corruptos), empieza vacío
    }
  }

  // Convierte todos los hábitos a objetos planos y los guarda como JSON
  #persist() {
    try {
      localStorage.setItem(
        /*InMemoryHabitRepository.#STORAGE_KEY,*/
        JSON.stringify(this.#habits.map((h) => h.toJSON())), // instancias Habit → string JSON
      );
    } catch {
      // Silencioso: localStorage puede estar lleno o deshabilitado
    }
  }

  // save() y delete() llaman a #persist() después de cada cambio
  save(habit) {
    const index = this.#habits.findIndex((h) => h.id === habit.id);
    if (index !== -1) {
      this.#habits[index] = habit;
    } else {
      this.#habits.push(habit);
    }
    this.#persist(); // ← guarda automáticamente
  }

  delete(id) {
    const index = this.#habits.findIndex((h) => h.id === id);
    if (index !== -1) {
      this.#habits.splice(index, 1); // elimina el hábito del array
      this.#persist(); // ← guarda automáticamente
      return true;
    }
    return false;
  }
}


// -----------------------------------------------------------------------------
// PASO 4: HabitService persiste los check-ins también
// -----------------------------------------------------------------------------
// Antes, checkIn() registraba el check-in en el objeto Habit en memoria,
// pero no avisaba al repositorio. Había que llamar save() aparte o no se guardaba.
//
// Ahora checkIn() llama a this.#repository.save(habit) después de registrar,
// lo que dispara #persist() automáticamente.

class HabitService {
  checkIn(habitId, date) {
   /*const habit = this.#repository.getById(habitId);
    const result = habit.registerCheckIn(date); // modifica el objeto en memoria
    this.#repository.save(habit);               // persiste el cambio en localStorage
    return result;*/
  }

  // Nuevo método: removeCheckIn también persiste
  removeCheckIn(habitId, date) {
    /*const habit = this.#repository.getById(habitId);
    if (habit) {
      habit.removeCheckIn(date);
      this.#repository.save(habit); // persiste la eliminación
    }*/
  }
}


// -----------------------------------------------------------------------------
// FLUJO COMPLETO — ¿Qué pasa cuando el usuario crea un hábito?
// -----------------------------------------------------------------------------
//
//  1. Usuario escribe nombre y frecuencia → clic en "Crear Hábito"
//  2. Se llama habitService.createHabit('Meditar', 'daily')
//  3. Se crea un new Habit('Meditar', 'daily')
//  4. Se llama repository.save(habit)
//  5. save() agrega el hábito al array #habits
//  6. save() llama #persist()
//  7. #persist() llama habit.toJSON() → objeto plano
//  8. #persist() llama JSON.stringify() → string
//  9. #persist() llama localStorage.setItem('habits_data', string)
//  10. ¡Guardado! El hábito sobrevive recargas de página


// -----------------------------------------------------------------------------
// FLUJO COMPLETO — ¿Qué pasa cuando el usuario recarga la página?
// -----------------------------------------------------------------------------
//
//  1. DOMContentLoaded dispara initApp()
//  2. Se crea new InMemoryHabitRepository()
//  3. El constructor llama this.#load()
//  4. #load() llama localStorage.getItem('habits_data') → string JSON
//  5. #load() llama JSON.parse() → array de objetos planos
//  6. #load() llama Habit.fromJSON(data) por cada objeto → instancias Habit reales
//  7. this.#habits queda poblado con los hábitos del usuario
//  8. renderHabits() muestra todo como si nunca se hubiera recargado


// -----------------------------------------------------------------------------
// RESUMEN: ¿Qué enseña Platzi con "repository pattern sin código basura"?
// -----------------------------------------------------------------------------
//
// "Sin código basura" significa que localStorage NO aparece esparcido por
// todo el código. No hay localStorage.setItem() en la función addHabit(),
// ni en los event listeners, ni en renderHabits(). Todo está encapsulado
// en el repositorio.
//
// El patrón Repository actúa como una "caja negra" de almacenamiento:
//   - El servicio (HabitService) solo llama save(), delete(), list(), getById()
//   - No sabe NI le importa si los datos van a localStorage, a una API, a IndexedDB
//   - Si mañana quisieras cambiar a una API REST, solo cambias el repositorio
//
// Comparación:
//
//   ❌ Sin patrón (código basura):
//      - localStorage.setItem disperso en 10 lugares del código
//      - Difícil de mantener, difícil de cambiar
//
//   ✅ Con Repository Pattern:
//      - Un solo lugar maneja la persistencia
//      - toJSON() / fromJSON() manejan la serialización
//      - #load() y #persist() son privados → el exterior no puede romperlos


// =============================================================================
// MEJORA: Principio Open/Closed + LocalStorageHabitRepository
// Prompt mejorado del curso: crear un repositorio separado para localStorage
// manteniendo InMemoryHabitRepository intacto y permitiendo cambiar
// entre implementaciones fácilmente.
// =============================================================================


// -----------------------------------------------------------------------------
// ¿QUÉ ES EL PRINCIPIO OPEN/CLOSED?
// -----------------------------------------------------------------------------
// "Las clases deben estar abiertas a extensión pero cerradas a modificación."
//
// Aplicado aquí:
//   - HabitService NUNCA cambia aunque cambie la fuente de datos.
//   - Para agregar persistencia nueva (API, IndexedDB) solo creamos
//     una nueva clase que extiende HabitRepository.
//   - No tocamos el código que ya funciona.
//
// Cambiar de fuente de datos es tan simple como cambiar UNA línea:
//
//   const habitRepository = new InMemoryHabitRepository();     // ← para tests
//   const habitRepository = new LocalStorageHabitRepository(); // ← para producción
//   const habitRepository = new ApiHabitRepository();          // ← para backend (futuro)


// -----------------------------------------------------------------------------
// PASO 5: HabitRepository — la clase base (contrato)
// -----------------------------------------------------------------------------
// Define los métodos que TODOS los repositorios deben implementar.
// Si alguien crea un nuevo repositorio y olvida implementar un método,
// el error "not implemented" lo avisa de inmediato.

class HabitRepository {
  save(habit)    { throw new Error('save() not implemented'); }
  getById(id)    { throw new Error('getById() not implemented'); }
  list()         { throw new Error('list() not implemented'); }
  delete(id)     { throw new Error('delete() not implemented'); }
}

// Sin esta clase base, dos repositorios distintos podrían tener métodos
// con nombres diferentes (ej: uno usa findAll() y otro usa list()),
// y HabitService se rompería al cambiar. El contrato garantiza la consistencia.


// -----------------------------------------------------------------------------
// PASO 6: InMemoryHabitRepository — ahora es puro (sin localStorage)
// -----------------------------------------------------------------------------
// Ahora extiende HabitRepository y solo guarda datos en un array en memoria.
// No toca localStorage. Es ideal para tests unitarios o entornos sin navegador.

class InMemoryHabitRepository extends HabitRepository {
  #habits = [];

  save(habit) {
    const index = this.#habits.findIndex((h) => h.id === habit.id);
    if (index !== -1) {
      this.#habits[index] = habit;  // actualiza si ya existe
    } else {
      this.#habits.push(habit);     // agrega si es nuevo
    }
    // Sin #persist() → datos solo en memoria, se pierden al recargar
  }

  getById(id)  { return this.#habits.find((h) => h.id === id) || null; }
  list()       { return [...this.#habits]; }
  delete(id)   { /* splice + return true/false, sin #persist() */ }
}


// -----------------------------------------------------------------------------
// PASO 7: LocalStorageHabitRepository — la implementación persistente
// -----------------------------------------------------------------------------
// Extiende HabitRepository e implementa los mismos métodos, pero ahora
// también llama #persist() para guardar en localStorage después de cada cambio,
// y #load() al iniciar para recuperar los datos guardados.

class LocalStorageHabitRepository extends HabitRepository {
  static #STORAGE_KEY = 'habits_data';
  #habits = [];

  constructor() {
    super();         // ← llama al constructor de HabitRepository
    this.#load();    // ← carga datos guardados al inicializar
  }

  // Al iniciar: localStorage → JSON.parse → fromJSON → instancias Habit
  #load() {
    /*try {
      /*const stored = localStorage.getItem(LocalStorageHabitRepository.#STORAGE_KEY);
      if (stored) {
        this.#habits = JSON.parse(stored).map((data) => Habit.fromJSON(data));
      }
    } catch {
      this.#habits = []; // datos corruptos → empieza limpio
    }
  }*/

  // Al cambiar: instancias Habit → toJSON → JSON.stringify → localStorage
  /*#persist() {
    try {
      localStorage.setItem(
        LocalStorageHabitRepository.#STORAGE_KEY,
        JSON.stringify(this.#habits.map((h) => h.toJSON())),
      );
    } catch {
      // localStorage lleno o en modo privado sin permisos
    }
  }*/

  /*save(habit) {
    const index = this.#habits.findIndex((h) => h.id === habit.id);
    if (index !== -1) {
      this.#habits[index] = habit;
    } else {
      this.#habits.push(habit);
    }
    this.#persist(); // ← única diferencia con InMemoryHabitRepository
  }

  getById(id) { return this.#habits.find((h) => h.id === id) || null; }
  list()      { return [...this.#habits]; }

  delete(id) {
    const index = this.#habits.findIndex((h) => h.id === id);
    if (index !== -1) {
      this.#habits.splice(index, 1);
      this.#persist(); // ← también persiste al borrar
      return true;
    }
    return false;
  }
}


// -----------------------------------------------------------------------------
// ¿Cómo se conecta con HabitService?
// -----------------------------------------------------------------------------
// HabitService recibe el repositorio como dependencia (inyección de dependencias).
// No importa qué tipo de repositorio sea, siempre que tenga save/getById/list/delete.

/*
const habitRepository = new LocalStorageHabitRepository(); // ← solo esta línea cambia
const habitService = new HabitService(habitRepository, filterState);*/

// HabitService no sabe nada de localStorage. Solo sabe que puede llamar:
//   this.#repository.save(habit)
//   this.#repository.getById(id)
//   this.#repository.list()
//   this.#repository.delete(id)
//
// Esto es la esencia del principio Open/Closed: el servicio está CERRADO
// a cambios, pero el sistema está ABIERTO a nuevas implementaciones.


// -----------------------------------------------------------------------------
// RESUMEN FINAL — Evolución de la implementación
// -----------------------------------------------------------------------------
//
//  PRIMERA VERSIÓN (sin persistencia):
//    InMemoryHabitRepository → datos solo en memoria → se pierden al recargar
//
//  SEGUNDA VERSIÓN (localStorage dentro de InMemory — código mejorable):
//    InMemoryHabitRepository con #load() y #persist() mezclados
//    → Funciona pero mezcla dos responsabilidades en una sola clase
//
//  VERSIÓN FINAL (Open/Closed aplicado):
//    HabitRepository          ← contrato base
//    InMemoryHabitRepository  ← solo memoria (tests)
//    LocalStorageHabitRepository ← persistente (producción)
//    → Cada clase tiene UNA sola responsabilidad
//    → Cambiar la fuente de datos = cambiar 1 línea en app.js
//    → HabitService nunca cambia



  }
}
