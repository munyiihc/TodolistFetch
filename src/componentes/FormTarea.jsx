// Formulario para crear, actualizar y borrar tareas por ID
// =====================================
import React, { useState } from "react";          // Importo React y el hook useState para manejar estados locales
import Alerta from "./Alerta.jsx";                // Importo el componente Alerta para mostrar mensajes de éxito/error

export default function FormTarea({ onCrear, onActualizar, onBorrar, onVaciar, usuarioActual }) { 
  // Defino el componente FormTarea
  // Recibe 5 props:
  // - onCrear: función callback para crear una tarea
  // - onActualizar: callback para actualizar tarea por ID
  // - onBorrar: callback para borrar tarea por ID
  // - onVaciar: callback para vaciar todas las tareas del usuario
  // - usuarioActual: nombre del usuario activo, solo para mostrar

  const [label, setLabel] = useState("");         // Estado: descripción de la nueva tarea
  const [hecha, setHecha] = useState(false);      // Estado: checkbox de si la nueva tarea está hecha o no
  const [idEditar, setIdEditar] = useState("");   // Estado: ID de la tarea que se va a editar
  const [labelEditar, setLabelEditar] = useState(""); // Estado: nuevo texto/label para la tarea editada
  const [hechaEditar, setHechaEditar] = useState(false); // Estado: checkbox de si la tarea editada está hecha
  const [idBorrar, setIdBorrar] = useState("");   // Estado: ID de la tarea que se va a borrar
  const [mensaje, setMensaje] = useState("");     // Estado: texto del mensaje de alerta
  const [tipo, setTipo] = useState("exito");      // Estado: tipo de alerta ("exito" o "error")

  // Crear nueva tarea
  const manejarCrear = async (e) => {
    e.preventDefault();                           // Evito que el formulario recargue la página
    setMensaje("");                               // Limpio mensajes anteriores
    try {
      await onCrear({ label, is_done: hecha });   // Llamo la función onCrear pasada como prop
      setTipo("exito");                           // Indico que la operación fue exitosa
      setMensaje(`Tarea creada para "${usuarioActual}".`); // Mensaje de éxito
      setLabel("");                               // Limpio el campo de texto
      setHecha(false);                            // Reseteo el checkbox
    } catch (err) {
      setTipo("error");                           // Indico que hubo un error
      setMensaje(err.message);                    // Muestro el error recibido
    }
  };

  // Actualizar tarea por ID
  const manejarActualizar = async () => {
    setMensaje("");                               // Limpio mensajes anteriores
    try {
      await onActualizar(Number(idEditar), { label: labelEditar, is_done: hechaEditar }); 
      // Llamo a onActualizar con el ID y los nuevos datos
      setTipo("exito");                           // Éxito
      setMensaje(`Tarea #${idEditar} actualizada.`); // Mensaje de confirmación
      setIdEditar("");                            // Limpio el input del ID
      setLabelEditar("");                         // Limpio el input del nuevo texto
      setHechaEditar(false);                      // Reseteo el checkbox
    } catch (err) {
      setTipo("error");                           // Error
      setMensaje(err.message);                    // Muestro el error
    }
  };

  // Borrar tarea por ID
  const manejarBorrar = async () => {
    setMensaje("");                               // Limpio mensajes
    try {
      await onBorrar(Number(idBorrar));           // Llamo a onBorrar con el ID
      setTipo("exito");                           // Éxito
      setMensaje(`Tarea #${idBorrar} eliminada.`);// Mensaje de confirmación
      setIdBorrar("");                            // Limpio el input del ID
    } catch (err) {
      setTipo("error");                           // Error
      setMensaje(err.message);                    // Muestro el error
    }
  };

  // Vaciar todas las tareas
  const manejarVaciar = async () => {
    setMensaje("");                               // Limpio mensajes
    try {
      await onVaciar();                           // Llamo a onVaciar (sin argumentos)
      setTipo("exito");                           // Éxito
      setMensaje(`Todas las tareas de "${usuarioActual}" han sido eliminadas.`);  // Mensaje de confirmación
    } catch (err) {
      setTipo("error");                           // Error
      setMensaje(err.message);                    // Muestro el error
    }
  };

  return (
    <div className="tarjeta">                     {/* Contenedor con estilo tarjeta */}
      <h2>Tareas de: <span className="resaltado">{usuarioActual || "(ninguno)"}</span></h2>
      {/* Título que muestra de qué usuario son las tareas */}

      {/* Crear nueva tarea */}
      <form onSubmit={manejarCrear} className="bloque">
        <h3>Crear tarea</h3>
        <input
          className="entrada"
          type="text"
          placeholder="Descripción de la tarea"
          value={label}
          onChange={(e) => setLabel(e.target.value)} // Actualiza el estado con lo que escribe el usuario
        />
        <label className="checkbox">
          <input 
            type="checkbox" 
            checked={hecha} 
            onChange={(e) => setHecha(e.target.checked)} 
          />
          ¿Marcada como hecha?
        </label>
        <button className="btn btn-primario" type="submit">Añadir</button>
      </form>

      {/* Actualizar tarea por ID */}
      <div className="bloque">
        <h3>Actualizar tarea por ID</h3>
        <input
          className="entrada"
          type="number"
          placeholder="ID de la tarea"
          value={idEditar}
          onChange={(e) => setIdEditar(e.target.value)} // Actualizo estado con el ID
        />
        <input
          className="entrada"
          type="text"
          placeholder="Nuevo label"
          value={labelEditar}
          onChange={(e) => setLabelEditar(e.target.value)} // Actualizo estado con el nuevo texto
        />
        <label className="checkbox">
          <input 
            type="checkbox" 
            checked={hechaEditar} 
            onChange={(e) => setHechaEditar(e.target.checked)} 
          />
          ¿Hecha?
        </label>
        <button className="btn" onClick={manejarActualizar}>Actualizar</button>
      </div>

      {/* Borrar tarea por ID */}
      <div className="bloque">
        <h3>Borrar tarea por ID</h3>
        <input
          className="entrada"
          type="number"
          placeholder="ID a borrar"
          value={idBorrar}
          onChange={(e) => setIdBorrar(e.target.value)} // Actualizo estado con el ID
        />
        <button className="btn btn-peligro" onClick={manejarBorrar}>Borrar</button>
      </div>
      

      {/* Vaciar todas las tareas */}
      <div className="bloque">
        <h3>Vaciar todas las tareas del usuario</h3>
        <button className="btn btn-advertencia" onClick={manejarVaciar}>Vaciar lista</button>
      </div>

      {/* Alerta de operaciones */}
      <Alerta tipo={tipo} mensaje={mensaje} />     {/* Componente que muestra el mensaje de éxito o error */}
    </div>
  );
}
