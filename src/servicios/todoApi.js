// Módulo centralizado para TODAS las llamadas fetch a la API 

const BASE_URL = "https://playground.4geeks.com/todo"; 
// URL base de la API, se reutiliza en todas las funciones

// Función: crearUsuario
// - Crea un usuario nuevo en la API
// - Método: POST /users/{user_name}
export async function crearUsuario(nombreUsuario) {
  // Construyo la URL con el nombre de usuario, usando encodeURIComponent
  // (necesario para caracteres especiales como ñ o espacios)
  const url = `${BASE_URL}/users/${encodeURIComponent(nombreUsuario)}`;

  // Ejecuto el fetch con método POST (crear)
  const resp = await fetch(url, { method: "POST" });

  // Si la respuesta NO es exitosa -> lanzo error con info detallada
  if (!resp.ok) {
    const texto = await resp.text();  // Obtengo el texto de error del servidor
    throw new Error(`No se pudo crear el usuario (${resp.status}): ${texto}`);
  }

  // Devuelvo el JSON de la respuesta (ej: { name: "string", id: 0 })
  return resp.json();
}

// Función: borrarUsuario
// - Elimina un usuario existente
// - Método: DELETE /users/{user_name}
export async function borrarUsuario(nombreUsuario) {
  // Construyo la URL del usuario a eliminar
  const url = `${BASE_URL}/users/${encodeURIComponent(nombreUsuario)}`;
  
  // Llamada con DELETE
  const resp = await fetch(url, { method: "DELETE" });

  // Manejo de error
  if (!resp.ok) {
    const texto = await resp.text();
    throw new Error(`No se pudo borrar el usuario (${resp.status}): ${texto}`);
  }

  // Devuelve un string (la API responde solo un mensaje simple)
  return resp.json();
}

// Función: obtenerUsuarioConTareas
// - Obtiene el objeto de usuario + su array de todos
// - Método: GET /users/{user_name}
export async function obtenerUsuarioConTareas(nombreUsuario) {
  const url = `${BASE_URL}/users/${encodeURIComponent(nombreUsuario)}`;
  const resp = await fetch(url);

  if (!resp.ok) {
    const texto = await resp.text();
    throw new Error(`No se pudieron cargar las tareas (${resp.status}): ${texto}`);
  }

  // Respuesta JSON con la estructura: { name, todos: [{label,is_done,id}, ...] }
  return resp.json();
}

// Función: crearTarea
// - Crea una tarea para un usuario dado
// - Método: POST /todos/{user_name}
// - Body: { label: string, is_done: boolean }
export async function crearTarea(nombreUsuario, tarea) {
  const url = `${BASE_URL}/todos/${encodeURIComponent(nombreUsuario)}`;
  const resp = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" }, // Importante: indicar que enviamos JSON
    body: JSON.stringify(tarea),                     // Serializo el objeto tarea a JSON
  });

  if (!resp.ok) {
    const texto = await resp.text();
    throw new Error(`No se pudo crear la tarea (${resp.status}): ${texto}`);
  }

  // Devuelve un objeto con { label, is_done, id }
  return resp.json();
}

// Función: actualizarTareaPorId
// - Actualiza una tarea por su ID
// - Método: PUT /todos/{todo_id}
// - Body: { label: string, is_done: boolean }
export async function actualizarTareaPorId(idTarea, datos) {
  const url = `${BASE_URL}/todos/${idTarea}`;
  const resp = await fetch(url, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(datos), // datos = {label: "...", is_done: true/false}
  });

  if (!resp.ok) {
    const texto = await resp.text();
    throw new Error(`No se pudo actualizar la tarea (${resp.status}): ${texto}`);
  }

  return resp.json(); // Devuelve { label, is_done, id }
}

// Función: borrarTareaPorId
// - Elimina una tarea por su ID
// - Método: DELETE /todos/{todo_id}
export async function borrarTareaPorId(idTarea) {
  const url = `${BASE_URL}/todos/${idTarea}`;
  const resp = await fetch(url, { method: "DELETE" });

  if (!resp.ok) {
    const texto = await resp.text();
    throw new Error(`No se pudo borrar la tarea (${resp.status}): ${texto}`);
  }

  // ✅ La API puede devolver 204 (sin cuerpo) o texto plano.
  // Evitamos fallar por intentar parsear JSON vacío.
  try {
    return await resp.json();      // si hay JSON válido
  } catch {
    return { ok: true };           // sin cuerpo o no-JSON -> consideramos éxito
  }
}

// Función: vaciarTodasLasTareas
// - Elimina TODAS las tareas de un usuario (una a una)
// - Estrategia: GET todas -> DELETE cada id -> Promise.all
export async function vaciarTodasLasTareas(nombreUsuario) {
  // Primero obtengo el usuario con sus tareas
  const usuario = await obtenerUsuarioConTareas(nombreUsuario);
  const ids = (usuario.todos || []).map((t) => t.id); // Extraigo los IDs de cada tarea

  // Si no hay tareas, retorno un array vacío directamente
  if (ids.length === 0) return [];

  // Borro todas en paralelo con Promise.all
  const resultados = await Promise.all(
    ids.map((id) =>
      borrarTareaPorId(id).catch((e) => ({ error: true, mensaje: e.message }))
      // En caso de error al borrar una, capturo el error y lo devuelvo en un objeto
    )
  );

  return resultados; // Devuelvo los resultados de cada borrado
}
