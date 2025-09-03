// src/App.jsx

// Importo React y los hooks que voy a usar
import React, { useEffect, useState } from "react";

// --- Servicios (API) ---
// Importo todas las funciones que hacen llamadas fetch a la API
import {
  crearUsuario,          // Crea un usuario nuevo en la API
  borrarUsuario,         // Borra un usuario existente
  obtenerUsuarioConTareas, // Obtiene usuario + lista de tareas
  crearTarea,            // Crea una tarea nueva para el usuario
  actualizarTareaPorId,  // Actualiza una tarea específica por ID
  borrarTareaPorId,      // Elimina una tarea por ID
  vaciarTodasLasTareas,  // Elimina todas las tareas del usuario
} from "./servicios/todoApi.js";

// --- Componentes UI ---
// Importo mis componentes para la interfaz
import FormUsuario from "./componentes/FormUsuario.jsx";
import FormTarea   from "./componentes/FormTarea.jsx";
import ListaTareas from "./componentes/ListaTareas.jsx";

export default function App() {
  // --- Estado ---
  const [usuario, setUsuario] = useState("");  // Guardo el usuario actual en memoria
  const [tareas, setTareas]   = useState([]);  // Guardo las tareas del usuario en memoria

  // --- Efectos ---
  useEffect(() => {
    // Cuando la app arranca, reviso si había un usuario guardado en localStorage
    const guardado = localStorage.getItem("usuario_actual");
    if (guardado) {
      // Si existe, lo cargo como usuario actual
      setUsuario(guardado);
      // Y de paso intento cargar sus tareas automáticamente
      manejarCargarTareas(guardado).catch(() => {});
    }
  }, []); // [] => solo se ejecuta una vez, al montar el componente

  // --- Handlers: Usuario ---
  const manejarCrearUsuario = async (nombre) => {
    // Creo un nuevo usuario en la API
    if (!nombre) throw new Error("Debes escribir un nombre de usuario."); // Valido que no esté vacío
    await crearUsuario(nombre);       // Llamo a la API para crear
    setUsuario(nombre);               // Actualizo el estado local
    localStorage.setItem("usuario_actual", nombre); // Persiste en localStorage
    await manejarCargarTareas(nombre); // Cargo las tareas de ese usuario (al inicio estará vacío)
  };

  const manejarBorrarUsuario = async (nombre) => {
    // Borro el usuario actual o el que me pasen
    const objetivo = nombre || usuario; // Uso el nombre que venga o el actual
    if (!objetivo) throw new Error("No hay usuario para borrar.");
    await borrarUsuario(objetivo);      // Llamada a la API
    if (objetivo === usuario) {
      // Si borré el usuario activo en pantalla
      setUsuario("");                   // Limpio el usuario en memoria
      setTareas([]);                    // Vacío las tareas en memoria
      localStorage.removeItem("usuario_actual"); // Lo borro del localStorage
    }
  };

  // --- Handlers: Tareas ---
  const manejarCargarTareas = async (nombre) => {
    // Cargo todas las tareas de un usuario
    const objetivo = nombre || usuario; // Uso el nombre pasado o el actual
    if (!objetivo) throw new Error("Primero indica un usuario.");
    const datos = await obtenerUsuarioConTareas(objetivo); // Llamo al GET
    setUsuario(datos.name);                                 // Actualizo el estado de usuario (por si la API normaliza el nombre)
    localStorage.setItem("usuario_actual", datos.name);     // Actualizo también en localStorage
    setTareas(datos.todos || []);                           // Guardo las tareas en el estado
  };

  const manejarCrearTarea = async (tarea) => {
    // Creo una tarea nueva
    if (!usuario) throw new Error("Primero crea o selecciona un usuario."); // Debe haber usuario
    if (!tarea?.label) throw new Error("La tarea debe tener una descripción."); // Debe tener texto
    await crearTarea(usuario, tarea); // Llamo a la API para crear
    await manejarCargarTareas();      // Refresco la lista de tareas
  };

  const manejarActualizarTarea = async (id, datos) => {
    // Actualizo una tarea específica por su ID
    if (!id && id !== 0) throw new Error("Debes indicar el ID de la tarea.");
    if (typeof datos?.is_done !== "boolean") throw new Error("'is_done' debe ser booleano.");
    if (!datos?.label) throw new Error("Debes indicar el nuevo 'label'.");
    await actualizarTareaPorId(id, datos); // PUT a la API
    await manejarCargarTareas();           // Refresco la lista desde el backend
  };

  const manejarBorrarTarea = async (id) => {
    // Borro una tarea específica
    if (!id && id !== 0) throw new Error("Debes indicar el ID a borrar.");
    await borrarTareaPorId(id); // DELETE en la API
    await manejarCargarTareas(); // Refresco lista automáticamente 🔄
  };

  const manejarVaciarTareas = async () => {
    // Borro todas las tareas de un usuario
    if (!usuario) throw new Error("No hay usuario seleccionado.");
    await vaciarTodasLasTareas(usuario); // Borro todas con DELETE en lote
    await manejarCargarTareas();         // Refresco lista (quedará vacía)
  };

  // ✅ Alternar is_done desde la tabla (cuando marco/desmarco un check en ListaTareas)
  const manejarAlternarEnLista = async (id, siguienteEstado) => {
    // Busco la tarea que corresponde
    const tarea = tareas.find((t) => t.id === id);
    if (!tarea) return;
    // Llamo a actualizar pero paso el mismo label y solo cambio is_done
    await manejarActualizarTarea(id, { label: tarea.label, is_done: siguienteEstado });
  };

  // --- Render ---
  return (
    <div className="contenedor">
      <h1 className="titulo">LISTA DE TAREAS</h1>

      {/* Bloque para gestionar usuarios */}
      <FormUsuario
        onCrear={manejarCrearUsuario}
        onBorrar={manejarBorrarUsuario}
        onCargar={manejarCargarTareas}
        usuarioActual={usuario}
      />

      {/* Bloque para crear/actualizar/borrar tareas */}
      <FormTarea
        onCrear={manejarCrearTarea}
        onActualizar={manejarActualizarTarea}
        onBorrar={manejarBorrarTarea}
        onVaciar={manejarVaciarTareas}
        usuarioActual={usuario}
      />

      {/* Tabla con todas las tareas */}
      <ListaTareas
        tareas={tareas}
        onRefrescar={() => manejarCargarTareas()}
        onAlternar={manejarAlternarEnLista} // callback para alternar check desde la tabla
      />
    </div>
  );
}
