-- SOP · 01 · Tickets
-- Contesta: qué le escribieron los jugadores a soporte desde Mia: los nuevos primero y, dentro de
--   cada grupo, el más reciente arriba.
-- Definiciones: un ticket es un toque en «Enviar a soporte», debajo de una respuesta de Mia.
--   `fecha` va en hora de Chicago. `usuario` es el nombre de ese momento. `pantalla` es donde
--   estaba al preguntar. `aviso` = el correo a soporte@ajilei.io salió; en falso, el ticket solo
--   está aquí (Resend falló, o ya iban 30 avisos ese día). Una cuenta borrada se lleva los suyos.
-- Lee: public.tickets_soporte
-- Ventana: los 200 primeros en ese orden; sin fechas que cambiar.
-- Columnas: id, fecha, usuario, pantalla, mensaje, estado, aviso
--
-- USO: correrla cuando llegue un aviso y, aunque no llegue ninguno, de vez en cuando: los de
-- `aviso = false` no avisan. Al terminar con uno, marcarlo atendido con la sentencia de abajo
-- (cambiando el id) y baja con los demás:
--
--   update public.tickets_soporte set estado = 'atendido' where id = 1;
--
-- Solo lectura: no crea nada ni deja rastro.
select t.id,
       t.creado_en at time zone 'America/Chicago' as fecha,
       t.usuario,
       t.pantalla,
       t.mensaje,
       t.estado,
       t.aviso_enviado                            as aviso
  from public.tickets_soporte t
 order by (t.estado = 'nuevo') desc, t.creado_en desc, t.id desc
 limit 200;
