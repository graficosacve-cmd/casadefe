-- =====================================================================
-- Casa de Fe App · Parte 5 · Entrar con nombre y PIN
-- Cómo usarlo: pégalo en Supabase > SQL Editor > New query y pulsa "Run".
-- Se puede correr varias veces sin problema.
-- =====================================================================

-- Revisa el PIN de una persona, en un solo paso protegido:
-- - Si el PIN es correcto: reinicia los intentos fallidos.
-- - Si es incorrecto: suma un intento; al 5º, bloquea 15 minutos.
-- - Si está bloqueada: no revisa nada hasta que pase el tiempo.
create or replace function entrar(p_usuario uuid, p_pin text)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  u usuarios%rowtype;
begin
  -- "for update" evita que dos intentos al mismo tiempo se salten el límite
  select * into u from usuarios where id = p_usuario for update;

  if not found or not u.activo then
    return jsonb_build_object('ok', false, 'motivo', 'no_existe');
  end if;

  if u.bloqueado_hasta is not null and u.bloqueado_hasta > now() then
    return jsonb_build_object('ok', false, 'motivo', 'bloqueado', 'bloqueado_hasta', u.bloqueado_hasta);
  end if;

  if p_pin ~ '^[0-9]{4}$' and u.pin_hash = crypt(p_pin, u.pin_hash) then
    update usuarios set intentos_fallidos = 0, bloqueado_hasta = null where id = u.id;
    return jsonb_build_object('ok', true, 'id', u.id, 'iglesia_id', u.iglesia_id);
  end if;

  if u.intentos_fallidos + 1 >= 5 then
    update usuarios
       set intentos_fallidos = 0, bloqueado_hasta = now() + interval '15 minutes'
     where id = u.id
     returning bloqueado_hasta into u.bloqueado_hasta;
    return jsonb_build_object('ok', false, 'motivo', 'bloqueado', 'bloqueado_hasta', u.bloqueado_hasta);
  end if;

  update usuarios set intentos_fallidos = u.intentos_fallidos + 1 where id = u.id;
  return jsonb_build_object('ok', false, 'motivo', 'pin_incorrecto',
                            'intentos_restantes', 4 - u.intentos_fallidos);
end;
$$;

-- Cambia el PIN de una persona (lo usará el líder en la parte 7).
create or replace function guardar_pin(p_usuario uuid, p_pin text)
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  if p_pin !~ '^[0-9]{4}$' then
    raise exception 'El PIN debe tener 4 números';
  end if;
  update usuarios
     set pin_hash = crypt(p_pin, gen_salt('bf', 10)), intentos_fallidos = 0, bloqueado_hasta = null
   where id = p_usuario;
end;
$$;

-- Crea una persona nueva con su PIN cifrado (parte 7).
create or replace function crear_usuario(p_iglesia uuid, p_nombre text, p_rol text, p_area text, p_pin text)
returns uuid
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_id uuid;
begin
  if p_pin !~ '^[0-9]{4}$' then
    raise exception 'El PIN debe tener 4 números';
  end if;
  insert into usuarios (iglesia_id, nombre, rol, area, pin_hash)
  values (p_iglesia, trim(p_nombre), p_rol, nullif(trim(p_area), ''), crypt(p_pin, gen_salt('bf', 10)))
  returning id into v_id;
  return v_id;
end;
$$;

-- Solo nuestro servidor (clave secreta) puede usar estas funciones.
revoke execute on function entrar(uuid, text) from public, anon, authenticated;
revoke execute on function guardar_pin(uuid, text) from public, anon, authenticated;
revoke execute on function crear_usuario(uuid, text, text, text, text) from public, anon, authenticated;
grant execute on function entrar(uuid, text) to service_role;
grant execute on function guardar_pin(uuid, text) to service_role;
grant execute on function crear_usuario(uuid, text, text, text, text) to service_role;
