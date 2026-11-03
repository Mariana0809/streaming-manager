// Cliente de Supabase simulado para los tests de servicios.
//
// `state.responses` es una cola por tabla: cada llamada a .from(tabla) consume
// la siguiente respuesta, en el mismo orden en que el servicio las pide.
// `state.calls` guarda lo que se envió, para poder revisar el payload, los
// filtros y las columnas pedidas en cada operación.
export function createSupabaseMock(state) {
  function from(table) {
    const queue = state.responses[table] ?? []
    const result = queue.length > 0 ? queue.shift() : { data: null, error: null, count: 0 }
    const call = { table, op: 'select', payload: null, filters: [], columns: null }
    state.calls.push(call)

    const query = {
      select: (columns) => {
        // Se guarda para poder verificar que la consulta pide las columnas
        // que después el servicio va a leer.
        call.columns = columns ?? '*'
        return query
      },
      insert: (payload) => {
        call.op = 'insert'
        call.payload = payload
        return query
      },
      update: (payload) => {
        call.op = 'update'
        call.payload = payload
        return query
      },
      delete: () => {
        call.op = 'delete'
        return query
      },
      eq: (column, value) => {
        call.filters.push(['eq', column, value])
        return query
      },
      neq: (column, value) => {
        call.filters.push(['neq', column, value])
        return query
      },
      gte: (column, value) => {
        call.filters.push(['gte', column, value])
        return query
      },
      lte: (column, value) => {
        call.filters.push(['lte', column, value])
        return query
      },
      order: () => query,
      single: () => Promise.resolve(result),
      // El builder es "thenable" para poder hacer `await query` directamente,
      // que es como el servicio lee los conteos y los deletes.
      then: (onFulfilled, onRejected) => Promise.resolve(result).then(onFulfilled, onRejected),
    }

    return query
  }

  // Las funciones de la base (rpc) usan su propia cola: state.responses['rpc:nombre'].
  function rpc(name, args) {
    const queue = state.responses[`rpc:${name}`] ?? []
    const result = queue.length > 0 ? queue.shift() : { data: null, error: null }
    state.calls.push({ table: `rpc:${name}`, op: 'rpc', payload: args ?? null, filters: [], columns: null })
    return Promise.resolve(result)
  }

  return { from, rpc }
}

// Respuesta exitosa. `extra` sirve para agregar count en las consultas de conteo.
export function ok(data, extra = {}) {
  return { data, error: null, ...extra }
}

// Respuesta con error, tal como la devuelve supabase-js.
export function fails(error) {
  return { data: null, error }
}

export function findCall(state, table, op) {
  return state.calls.find((call) => call.table === table && call.op === op)
}

export function countCalls(state, table, op) {
  return state.calls.filter((call) => call.table === table && call.op === op).length
}
