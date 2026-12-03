-- TIE · 01 · Avatares animados pendientes
-- Contesta: qué avatares animados se compraron y aún no existen como recurso, y de quién: el
--   pedido que hay que producir en 72 h (Tienda v1.5 §6), los más viejos primero.
-- Definiciones: pendiente = fila de `inventario` con `tipo = 'avatar'` y artículo `<base>.animado` cuyo
--   `(base, tono, 'a')` no está en `avatares_hechos` (D-4: se deriva, no se guarda). El tono es el de
--   la fila: si el jugador cambia la piel de un animado ya hecho a una que no lo está, vuelve a salir.
--   `vence_en` = compra + 72 h; `horas` = las que lleva esperando. Una cuenta borrada se lleva su fila.
-- Lee: public.inventario, public.avatares_hechos, public.profiles
-- Ventana: todo; sin fechas que cambiar.
-- Columnas: username, base, tono, comprado_en, vence_en, horas
--
-- USO: correrla cuando entre un pedido y cada día mientras haya filas. Cuando el animado esté
-- subido a Storage, marcarlo hecho con la sentencia de abajo (cambiando base y tono) y la fila
-- desaparece para todos los que lo pidieron con ese tono:
--
--   insert into public.avatares_hechos (base, tono, nivel) values ('f02', 't3', 'a');
--
-- Solo lectura: no crea nada ni deja rastro.
select p.username,
       left(i.articulo, length(i.articulo) - length('.animado'))       as base,
       i.tono,
       i.adquirido_en                                                   as comprado_en,
       i.adquirido_en + interval '72 hours'                             as vence_en,
       round(extract(epoch from now() - i.adquirido_en) / 3600, 1)      as horas
  from public.inventario i
  join public.profiles p on p.id = i.jugador_id
 where i.tipo = 'avatar'
   and i.articulo like '%.animado'
   and not exists (select 1 from public.avatares_hechos h
                    where h.base = left(i.articulo, length(i.articulo) - length('.animado'))
                      and h.tono = i.tono
                      and h.nivel = 'a')
 order by i.adquirido_en, p.username
