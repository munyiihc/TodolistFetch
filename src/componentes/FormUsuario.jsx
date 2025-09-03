
import React, { useState } from "react";    // Importo React y el hook useState para manejar estados locales
import Alerta from "./Alerta.jsx";          // Importo el componente Alerta que muestra mensajes de éxito o error

export default function FormUsuario({ onCrear, onBorrar, onCargar, usuarioActual }) {
  // Defino el componente FormUsuario
  // Recibe 4 props:
  // - onCrear: función callback que crea un usuario en la API
  // - onBorrar: callback que borra un usuario en la API
  // - onCargar: callback que carga las tareas del usuario
  // - usuarioActual: nombre del usuario actualmente en uso (string)

  const [nombre, setNombre] = useState("");   // Estado local para el input donde escribimos el nombre de usuario
  const [mensaje, setMensaje] = useState(""); // Estado para guardar el texto de los mensajes de alerta
  const [tipo, setTipo] = useState("exito");  // Estado para indicar el tipo de alerta: "exito" o "error"

  // Función manejadora para crear usuario
  const manejarCrear = async (e) => {
    e.preventDefault();                       // Evito que el formulario haga refresh al enviar
    setMensaje("");                           // Limpio mensajes anteriores
    try {
      await onCrear(nombre);                  // Llamo a la función onCrear que recibo como prop, pasándole el nombre
      setTipo("exito");                       // Indico que fue exitoso
      setMensaje(`Usuario "${nombre}" creado correctamente.`); // Mensaje de éxito
      setNombre("");                          // Limpio el input
    } catch (err) {
      setTipo("error");                       // En caso de error, cambio tipo a "error"
      setMensaje(err.message);                // Muestro el mensaje del error
    }
  };

  // Función manejadora para borrar usuario
  const manejarBorrar = async () => {
    setMensaje("");                           // Limpio mensajes anteriores
    try {
      await onBorrar(nombre || usuarioActual);// Si hay algo escrito en input uso ese nombre, sino uso el usuario actual
      setTipo("exito");                       // Éxito
      setMensaje(`Usuario "${nombre || usuarioActual}" eliminado.`); // Mensaje de confirmación
      setNombre("");                          // Limpio input
    } catch (err) {
      setTipo("error");                       // Error
      setMensaje(err.message);                // Muestro el error
    }
  };

  // Función manejadora para cargar tareas de un usuario
  const manejarCargar = async () => {
    setMensaje("");                           // Limpio mensajes anteriores
    try {
      await onCargar(nombre || usuarioActual);// Llamo a la función que carga tareas, usando input o usuario actual
      setTipo("exito");                       // Éxito
      setMensaje(`Tareas de "${nombre || usuarioActual}" cargadas.`); // Mensaje de confirmación
    } catch (err) {
      setTipo("error");                       // Error
      setMensaje(err.message);                // Muestro el error
    }
  };

  return (
    <div className="tarjeta">                 {/* Contenedor principal con estilo de tarjeta */}

      {/* Título descriptivo */}
      <h2>Gestión de Usuario</h2>

      {/* Input para escribir el nombre de usuario */}
      <label className="etiqueta">Nombre de usuario:</label>
      <input
        className="entrada1"
        type="text"
        placeholder="Ej: MartaMuñoz"          // Texto que se muestra cuando el input está vacío
        value={nombre}                        // El valor del input se liga al estado "nombre"
        onChange={(e) => setNombre(e.target.value)} // Cada vez que el usuario escribe, actualizo el estado
      />

      {/* Botones de acción para usuario */}
      <div className="fila-botones">
        <button className="btn btn-primario" onClick={manejarCrear}>Crear usuario</button>
        {/* Al hacer click, se ejecuta manejarCrear */}

        <button className="btn" onClick={manejarCargar}>Cargar tareas</button>
        {/* Al hacer click, se ejecuta manejarCargar */}

        <button className="btn btn-peligro" onClick={manejarBorrar}>Borrar usuario</button>
        {/* Al hacer click, se ejecuta manejarBorrar */}
      </div>

      {/* Alerta de éxito o error */}
      <Alerta tipo={tipo} mensaje={mensaje} /> 
      {/* Renderiza el componente Alerta con el tipo y mensaje que estén en el estado */}
    </div>
  );
}
