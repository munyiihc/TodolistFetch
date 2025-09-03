import React from "react";                          // Importo React, necesario para poder definir componentes con JSX

export default function Alerta({ tipo = "exito", mensaje }) { 
  // Defino el componente funcional Alerta
  // Recibe dos props:
  // - tipo: indica el estilo de la alerta (puede ser "exito" o "error"), por defecto es "exito"
  // - mensaje: el texto que se va a mostrar dentro de la alerta

  // Calculo la clase CSS que se aplicará según el tipo de alerta
  // Si el tipo es "error" uso la clase "alerta alerta-error"
  // Si no, por defecto uso "alerta alerta-exito"
  const clase = tipo === "error" ? "alerta alerta-error" : "alerta alerta-exito";

  // Renderizo un bloque solo si existe un mensaje
  // - Si mensaje está vacío o undefined, devuelvo null (no se renderiza nada en pantalla)
  // - Si sí hay mensaje, renderizo un <div> con la clase calculada y el texto del mensaje
  if (!mensaje) return null;
  return <div className={clase}>{mensaje}</div>;
}
