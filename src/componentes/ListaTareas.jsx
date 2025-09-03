import React from "react";                         // Importo React (necesario para usar JSX)

export default function ListaTareas({ tareas = [], onRefrescar, onAlternar }) { 
  // Defino el componente ListaTareas
  // Recibe tres props (añadido onAlternar):
  // - tareas: un array con objetos de tarea (por defecto es un array vacío)
  // - onRefrescar: función callback que se ejecuta al pulsar el botón "Refrescar"
  // - onAlternar: función callback para marcar/desmarcar is_done desde la lista

  return (
    <div className="tarjeta">                      {/* Contenedor con estilo de tarjeta */}

      <div className="encabezado-lista">           {/* Encabezado de la lista de tareas */}
        <h2>Lista de Tareas</h2>                   {/* Título de la sección */}
        <button className="btn" onClick={onRefrescar}>Refrescar</button> 
        {/* Botón que ejecuta la función onRefrescar cuando se hace click */}
      </div>

      {/* Renderizado condicional: si no hay tareas, muestro un texto informativo */}
      {tareas.length === 0 ? (
        <p className="muted">No hay tareas todavía.</p> 
        // Texto en gris que avisa que aún no existen tareas
      ) : (
        // Si sí hay tareas, muestro una tabla con columnas ID / Descripción / Hecha
        <table className="tabla">                  {/* Tabla con estilo personalizado */}
          <thead>                                  {/* Cabecera de la tabla */}
            <tr>
              <th>ID</th>                          {/* Columna: identificador de la tarea */}
              <th>Descripción</th>                 {/* Columna: texto de la tarea */}
              <th>Hecha</th>                       {/* Columna: estado de la tarea */}
            </tr>
          </thead>
          <tbody>                                 {/* Cuerpo de la tabla */}
            {tareas.map((t) => (                   // Recorro el array de tareas con .map()
              <tr key={t.id}>                      {/* Cada fila representa una tarea (key = id) */}
                <td>{t.id}</td>                    {/* Celda con el ID de la tarea */}
                <td>{t.label}</td>                 {/* Celda con el texto/label de la tarea */}
                <td>
                  {/* ✅ Checkbox para marcar/desmarcar sin tocar nada más */}
                  <input
                    type="checkbox"
                    checked={!!t.is_done}
                    onChange={(e) => onAlternar && onAlternar(t.id, e.target.checked)}
                    aria-label={`Marcar tarea #${t.id} como ${t.is_done ? 'pendiente' : 'hecha'}`}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
