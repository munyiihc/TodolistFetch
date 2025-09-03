// src/App.jsx
import React, { useEffect, useState } from "react";

// --- Servicios (API) ---
import {
  crearUsuario,          // POST /users/{user_name}
  borrarUsuario,         // DELETE /users/{user_name}
  obtenerUsuarioConTareas, // GET /users/{user_name}
  crearTarea,            // POST /todos/{user_name}
  actualizarTareaPorId,  // PUT  /todos/{todo_id}
  borrarTareaPorId,      // DELETE /todos/{todo_id}
  vaciarTodasLasTareas,  // DELETE en lote
} from "./servicios/todoApi.js";

// --- Componentes UI ---
import FormUsuario from "./componentes/FormUsuario.jsx";
import FormTarea   from "./componentes/FormTarea.jsx";
import ListaTareas from "./componentes/ListaTareas.jsx";

export default function App() {
  // --- Estado ---
  const [usuario, setUsuario] = useState("");  // usuario activo
  const [tareas, setTareas]   = useState([]);  // [{id,label,is_done}, ...]

  // --- Efectos ---
  useEffect(() => {
    const guardado = localStorage.getItem("usuario_actual");
    if (guardado) {
      setUsuario(guardado);
      manejarCargarTareas(guardado).catch(() => {});
    }
  }, []);

  // --- Handlers: Usuario ---
  const manejarCrearUsuario = async (nombre) => {
    if (!nombre) throw new Error("Debes escribir un nombre de usuario.");
    await crearUsuario(nombre);
    setUsuario(nombre);
    localStorage.setItem("usuario_actual", nombre);
    await manejarCargarTareas(nombre);
  };

  const manejarBorrarUsuario = async (nombre) => {
    const objetivo = nombre || usuario;
    if (!objetivo) throw new Error("No hay usuario para borrar.");
    await borrarUsuario(objetivo);
    if (objetivo === usuario) {
      setUsuario("");
      setTareas([]);
      localStorage.removeItem("usuario_actual");
    }
  };

  // --- Handlers: Tareas ---
  const manejarCargarTareas = async (nombre) => {
    const objetivo = nombre || usuario;
    if (!objetivo) throw new Error("Primero indica un usuario.");
    const datos = await obtenerUsuarioConTareas(objetivo);
    setUsuario(datos.name);
    localStorage.setItem("usuario_actual", datos.name);
    setTareas(datos.todos || []);
  };

  const manejarCrearTarea = async (tarea) => {
    if (!usuario) throw new Error("Primero crea o selecciona un usuario.");
    if (!tarea?.label) throw new Error("La tarea debe tener una descripción.");
    await crearTarea(usuario, tarea);
    await manejarCargarTareas();
  };

  const manejarActualizarTarea = async (id, datos) => {
    if (!id && id !== 0) throw new Error("Debes indicar el ID de la tarea.");
    if (typeof datos?.is_done !== "boolean") throw new Error("'is_done' debe ser booleano.");
    if (!datos?.label) throw new Error("Debes indicar el nuevo 'label'.");
    await actualizarTareaPorId(id, datos);
    await manejarCargarTareas();
  };

  const manejarBorrarTarea = async (id) => {
    if (!id && id !== 0) throw new Error("Debes indicar el ID a borrar.");
    await borrarTareaPorId(id);
    await manejarCargarTareas(); // 🔄 refresca automáticamente tras borrar
  };

  const manejarVaciarTareas = async () => {
    if (!usuario) throw new Error("No hay usuario seleccionado.");
    await vaciarTodasLasTareas(usuario);
    await manejarCargarTareas();
  };

  // ✅ Alternar is_done desde la lista (mantengo tu validación de label + boolean)
  const manejarAlternarEnLista = async (id, siguienteEstado) => {
    const tarea = tareas.find((t) => t.id === id);
    if (!tarea) return;
    await manejarActualizarTarea(id, { label: tarea.label, is_done: siguienteEstado });
  };

  // --- Render ---
  return (
    <div className="contenedor">
      <h1 className="titulo">LISTA DE TAREAS</h1>

      <FormUsuario
        onCrear={manejarCrearUsuario}
        onBorrar={manejarBorrarUsuario}
        onCargar={manejarCargarTareas}
        usuarioActual={usuario}
      />

      <FormTarea
        onCrear={manejarCrearTarea}
        onActualizar={manejarActualizarTarea}
        onBorrar={manejarBorrarTarea}
        onVaciar={manejarVaciarTareas}
        usuarioActual={usuario}
      />

      <ListaTareas
        tareas={tareas}
        onRefrescar={() => manejarCargarTareas()}
        onAlternar={manejarAlternarEnLista}  // (si tu ListaTareas no lo usa, no pasa nada)
      />
    </div>
  );
}
