-- TIE · 01 · Avatares animados pendientes
-- Contesta: qué animaciones hay que producir y para quién: el pedido de 72 h (Tienda v1.5 §6),
--   los más viejos primero.
-- Definiciones: un animado comprado (fila de `inventario` con `tipo = 'avatar'` y artículo
--   `<base>.animado`) pide LOS CUATRO tonos de su base, no solo el de la fila (decisión de Victor
--   del 4-dic-2026, 1b-ii tramo A3): una fila por cada tono `t1`…`t4` de esa base cuyo
--   `(base, tono, 'a')` no está en `avatares_hechos` (D-4: se deriva, no se guarda). La pantalla
--   del jugador sigue diciendo «pendiente» por tono (el de su piel). `comprado_en` y `vence_en`
--   son los del pedido (compra + 72 h); `horas` = las que lleva esperando. Una cuenta borrada se
--   lleva su fila.
-- Lee: public.inventario, public.avatares_hechos, public.profiles
-- Ventana: todo; sin fechas que cambiar.
-- Columnas: username, base, tono, comprado_en, vence_en, horas
--
-- USO: correrla cuando entre un pedido y cada día mientras haya filas. Cuando una animación esté
-- subida a Storage, marcarla hecha con la sentencia de abajo (cambiando base y tono) y su fila
-- desaparece para todos los que compraron ese animado:
--
--   insert into public.avatares_hechos (base, tono, nivel) values ('f02', 't3', 'a');
--
-- Solo lectura: no crea nada ni deja rastro.
select p.username,
       left(i.articulo, length(i.articulo) - length('.animado'))       as base,
       t.tono,
       i.adquirido_en                                                   as comprado_en,
       i.adquirido_en + interval '72 hours'                             as vence_en,
       round(extract(epoch from now() - i.adquirido_en) / 3600, 1)      as horas
  from public.inventario i
  join public.profiles p on p.id = i.jugador_id
 cross join (values ('t1'), ('t2'), ('t3'), ('t4')) as t(tono)
 where i.tipo = 'avatar'
   and i.articulo like '%.animado'
   and not exists (select 1 from public.avatares_hechos h
                    where h.base = left(i.articulo, length(i.articulo) - length('.animado'))
                      and h.tono = t.tono
                      and h.nivel = 'a')
 order by i.adquirido_en, p.username, t.tono
