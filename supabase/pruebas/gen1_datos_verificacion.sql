-- ═══════════════════════════════════════════════════════════════════════════
-- AJILEI · GEN-1 · Tanda 1b + 1c — La invitación con datos fabricados (banco en memoria)
-- ═══════════════════════════════════════════════════════════════════════════
-- Ficha AJILEI_GEN-1_Tanda1bc_v1.0.md §2 (A.2). Migración que verifica:
-- supabase/migrations/20261218220000_gen1_invitacion.sql. Molde: rnk2_datos_verificacion.sql.
--
-- NO SE PEGA EN EL SQL EDITOR. El guion de Victor es `gen1_verificacion.sql`. Éste lo corre SÓLO
-- `npm run guiones`, para lo que el de Victor no cubre: los borrados de cuenta (del amigo y de la
-- invitadora), los códigos sin forma y el alta repetida.
--
-- NO DEJA RASTRO: `begin;` … `rollback;`, y una función en `pg_temp` que lo deshace lanzando
-- `gen1d_deshacer`.
--
-- LAS CUENTAS (todas se deshacen):
--   I  la invitadora · A y B sus amigas · J la invitadora que se borra · K su amiga
--   S1..S4 cuatro altas con un `inv` sin forma
-- ═══════════════════════════════════════════════════════════════════════════

begin;

create function pg_temp.gen1d_alta(p_uid uuid, p_usuario text, p_datos jsonb)
returns void language plpgsql as $fn$
begin
  insert into auth.users (id, instance_id, aud, role, email, encrypted_password,
                          created_at, updated_at, raw_app_meta_data, raw_user_meta_data)
  values (p_uid, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
          p_usuario || '@example.invalid', '', now(), now(), '{}', '{}');
  insert into public.profiles (id, username, origen, origen_datos)
  values (p_uid, p_usuario, case when p_datos is null then null else 'invitacion' end, p_datos);
end
$fn$;

create function pg_temp.gen1d_como(p_uid uuid, p_sql text)
returns text language plpgsql as $fn$
declare
  v text;
begin
  perform set_config('request.jwt.claims', json_build_object('sub', p_uid)::text, true);
  set local role authenticated;
  execute p_sql into v;
  reset role;
  perform set_config('request.jwt.claims', '', true);
  return coalesce(v, '(nulo)');
exception when others then
  return 'ERROR·' || sqlstate;
end
$fn$;

create function pg_temp.gen1d_verificar()
returns table (orden integer, prueba text, resultado text, detalle text)
language plpgsql
as $fn$
declare
  I  constant uuid := '6e1d0000-0000-4000-8000-0000000000b1';
  A  constant uuid := '6e1d0000-0000-4000-8000-0000000000b2';
  B  constant uuid := '6e1d0000-0000-4000-8000-0000000000b3';
  J  constant uuid := '6e1d0000-0000-4000-8000-0000000000b4';
  K  constant uuid := '6e1d0000-0000-4000-8000-0000000000b5';

  v_o integer[] := '{}';
  v_p text[]    := '{}';
  v_r text[]    := '{}';
  v_d text[]    := '{}';

  cod  text;
  codj text;
  t1 text; t2 text; t3 text;
  n1 bigint; n2 bigint; n3 bigint;
begin
  begin
    perform pg_temp.gen1d_alta(I, 'gen1d_i', null);
    perform pg_temp.gen1d_alta(J, 'gen1d_j', null);
    cod  := pg_temp.gen1d_como(I, 'select public.mi_enlace_invitacion()::text')::jsonb ->> 'codigo';
    codj := pg_temp.gen1d_como(J, 'select public.mi_enlace_invitacion()::text')::jsonb ->> 'codigo';

    -- ── D1 · el amigo borra su cuenta después de pagarle a I ─────────────
    perform pg_temp.gen1d_alta(A, 'gen1d_a', jsonb_build_object('inv', cod));
    perform pg_temp.gen1d_alta(B, 'gen1d_b', jsonb_build_object('inv', cod));
    perform public.cobrar_invitador_si_toca(A);
    perform public.cobrar_invitador_si_toca(B);
    delete from auth.users where id = A;
    select count(*) into n1 from public.invitaciones where invitado_id = A;
    select count(*) into n2 from public.premios_invitacion where huella = public.huella_correo('gen1d_a@example.invalid');
    t1 := pg_temp.gen1d_como(I, 'select public.mis_invitaciones()::text');
    v_o := v_o || 1; v_p := v_p || 'D1 · el amigo que ya le pagó a I borra su cuenta: su invitación se va, su marca por huella se queda; I sigue contando 2 (el libro) y «Ya juegan» sólo nombra a la que queda'::text;
    v_r := v_r || case when n1 = 0 and n2 = 1 and (t1::jsonb ->> 'n_pagadas')::integer = 2
                        and t1::jsonb -> 'ya_juegan' = '["gen1d_b"]'::jsonb then 'PASA' else 'FALLA' end;
    v_d := v_d || format('invitación de A=%s · marca de A=%s · I %s', n1, n2, t1);

    -- ── D2 · la invitadora se borra antes de la primera mano del amigo ───
    perform pg_temp.gen1d_alta(K, 'gen1d_k', jsonb_build_object('inv', codj));
    t1 := (select estado from public.invitaciones where invitado_id = K);
    delete from auth.users where id = J;
    select count(*) into n1 from public.invitaciones where invitado_id = K and invitador_id is null and estado = 'registrado';
    t2 := coalesce(public.cobrar_invitador_si_toca(K), '(nada)');
    t3 := pg_temp.gen1d_como(K, 'select public.mi_llegada()::text');
    select count(*) into n2 from public.enlaces_invitacion where codigo = codj;
    v_o := v_o || 2; v_p := v_p || 'D2 · la invitadora borra su cuenta antes de la primera mano del amigo: la invitación queda sin invitador, la primera mano no paga ni lanza, el amigo conserva sus 1.000 y su enlace deja de existir'::text;
    v_r := v_r || case when t1 = 'registrado' and n1 = 1 and t2 = '(nada)' and n2 = 0
                        and t3::jsonb = '{"bono":true,"invitacion":1000,"invitador":null}'::jsonb then 'PASA' else 'FALLA' end;
    v_d := v_d || format('al alta=%s · sin invitador=%s · primera mano=%s · llegada %s · enlace=%s', t1, n1, t2, t3, n2);

    -- ── D3 · un `inv` sin forma no es una invitación ─────────────────────
    perform pg_temp.gen1d_alta('6e1d0000-0000-4000-8000-0000000000c1', 'gen1d_s1', jsonb_build_object('inv', lower(cod)));
    perform pg_temp.gen1d_alta('6e1d0000-0000-4000-8000-0000000000c2', 'gen1d_s2', jsonb_build_object('inv', cod || 'A'));
    perform pg_temp.gen1d_alta('6e1d0000-0000-4000-8000-0000000000c3', 'gen1d_s3', jsonb_build_object('inv', 123456));
    perform pg_temp.gen1d_alta('6e1d0000-0000-4000-8000-0000000000c4', 'gen1d_s4', '{"idioma":"es-VE"}'::jsonb);
    select count(*) into n1 from public.invitaciones where invitado_id::text like '6e1d0000-0000-4000-8000-0000000000c%';
    select count(*) into n2 from public.eventos where jugador_id::text like '6e1d0000-0000-4000-8000-0000000000c%' and tipo = 'invitado_registrado';
    select count(*) into n3 from public.billeteras where jugador_id::text like '6e1d0000-0000-4000-8000-0000000000c%' and saldo = 2500;
    v_o := v_o || 3; v_p := v_p || 'D3 · un inv en minúsculas, de 7 letras, numérico o ausente: ninguna invitación ni evento; las cuatro altas siguen con su bono'::text;
    v_r := v_r || case when n1 = 0 and n2 = 0 and n3 = 4 then 'PASA' else 'FALLA' end;
    v_d := v_d || format('invitaciones=%s · eventos=%s · altas con bono=%s de 4', n1, n2, n3);

    -- ── D4 · el alta no se cobra dos veces ───────────────────────────────
    t1 := public.cobrar_invitacion_alta(B, cod);
    select count(*) into n1 from public.movimientos where jugador_id = B and tipo = 'premio_invitacion';
    select count(*) into n2 from public.eventos where jugador_id = B and tipo = 'invitado_registrado';
    v_o := v_o || 4; v_p := v_p || 'D4 · la interna del alta llamada otra vez para la misma cuenta: devuelve el estado que ya tenía, sin línea ni evento nuevos'::text;
    v_r := v_r || case when t1 = 'pagada' and n1 = 1 and n2 = 1 then 'PASA' else 'FALLA' end;
    v_d := v_d || format('estado=%s · líneas=%s · eventos=%s', t1, n1, n2);

    -- ── D5 · el enlace: el código no lleva nada de la cuenta ─────────────
    select count(*) into n1 from public.enlaces_invitacion e
      join public.profiles p on p.id = e.jugador_id
     where e.codigo ~ '^[A-HJ-NP-Z2-9]{6}$' and position(upper(left(p.username, 4)) in e.codigo) = 0;
    select count(*) into n2 from public.enlaces_invitacion;
    v_o := v_o || 5; v_p := v_p || 'D5 · los enlaces que quedan: seis signos del alfabeto de las salas, sin el usuario dentro'::text;
    v_r := v_r || case when n2 >= 1 and n1 = n2 then 'PASA' else 'FALLA' end;
    v_d := v_d || format('con su forma=%s de %s', n1, n2);

    raise exception 'gen1d_deshacer';
  exception when others then
    if sqlerrm <> 'gen1d_deshacer' then
      v_o := v_o || 999; v_p := v_p || 'X · el guion se detuvo'::text;
      v_r := v_r || 'FALLA'::text;
      v_d := v_d || (sqlstate || ' · ' || sqlerrm);
    end if;
  end;

  perform set_config('request.jwt.claims', '', true);
  return query select * from unnest(v_o, v_p, v_r, v_d);
end
$fn$;

select prueba, resultado, detalle
  from pg_temp.gen1d_verificar()
 order by orden;

rollback;
