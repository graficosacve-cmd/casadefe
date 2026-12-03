-- =====================================================================
-- Casa de Fe App · Datos de PRUEBA
-- Crea: la iglesia "Casa de Fe", 1 líder y 3 miembros de prueba,
-- un culto el próximo domingo y algunas tareas de ejemplo.
-- Cómo usarlo: pégalo en Supabase > SQL Editor y pulsa "Run".
-- Si "Casa de Fe" ya existe, no hace nada (así no se duplica).
--
--   Persona          Rol      PIN
--   Daniel (prueba)  líder    1111
--   María (prueba)   miembro  2222
--   Pedro (prueba)   miembro  3333
--   Lucía (prueba)   miembro  4444
-- =====================================================================

do $$
declare
  v_iglesia uuid;
  v_lider   uuid;
  v_maria   uuid;
  v_pedro   uuid;
  v_lucia   uuid;
  v_culto   uuid;
  v_tarea   uuid;
  v_domingo date := current_date + ((7 - extract(dow from current_date)::int) % 7);
begin
  if exists (select 1 from iglesias where nombre = 'Casa de Fe') then
    raise notice 'Casa de Fe ya existe: no se cargaron datos de prueba.';
    return;
  end if;

  insert into iglesias (nombre) values ('Casa de Fe') returning id into v_iglesia;

  insert into usuarios (iglesia_id, nombre, rol, area, pin_hash) values
    (v_iglesia, 'Daniel (prueba)', 'lider', 'Liderazgo', extensions.crypt('1111', extensions.gen_salt('bf', 10)))
    returning id into v_lider;
  insert into usuarios (iglesia_id, nombre, rol, area, pin_hash) values
    (v_iglesia, 'María (prueba)', 'miembro', 'Diseño', extensions.crypt('2222', extensions.gen_salt('bf', 10)))
    returning id into v_maria;
  insert into usuarios (iglesia_id, nombre, rol, area, pin_hash) values
    (v_iglesia, 'Pedro (prueba)', 'miembro', 'Fotografía y video', extensions.crypt('3333', extensions.gen_salt('bf', 10)))
    returning id into v_pedro;
  insert into usuarios (iglesia_id, nombre, rol, area, pin_hash) values
    (v_iglesia, 'Lucía (prueba)', 'miembro', 'Redes', extensions.crypt('4444', extensions.gen_salt('bf', 10)))
    returning id into v_lucia;

  insert into cultos (iglesia_id, fecha, titulo, creado_por)
    values (v_iglesia, v_domingo, 'Culto de domingo', v_lider)
    returning id into v_culto;

  -- Antes y durante el culto
  insert into tareas (iglesia_id, culto_id, categoria, tipo, momento, creada_por)
    values (v_iglesia, v_culto, 'servicio', 'fotos', 'antes', v_lider) returning id into v_tarea;
  insert into tarea_asignados values (v_iglesia, v_tarea, v_pedro);

  insert into tareas (iglesia_id, culto_id, categoria, tipo, momento, creada_por)
    values (v_iglesia, v_culto, 'servicio', 'protocolo', 'antes', v_lider) returning id into v_tarea;
  insert into tarea_asignados values (v_iglesia, v_tarea, v_maria);

  insert into tareas (iglesia_id, culto_id, categoria, tipo, momento, creada_por)
    values (v_iglesia, v_culto, 'servicio', 'anotaciones', 'antes', v_lider) returning id into v_tarea;
  insert into tarea_asignados values (v_iglesia, v_tarea, v_lucia);

  insert into tareas (iglesia_id, culto_id, categoria, tipo, momento, para_todos, creada_por, nota)
    values (v_iglesia, v_culto, 'servicio', 'pantalla', 'antes', true, v_lider,
            'Revisar que las letras de las canciones estén listas.');

  -- Después del culto (redes)
  insert into tareas (iglesia_id, culto_id, categoria, tipo, formato, momento, creada_por, titulo)
    values (v_iglesia, v_culto, 'redes', 'diseno', 'post', 'despues', v_lider, 'Post de la prédica')
    returning id into v_tarea;
  insert into tarea_asignados values (v_iglesia, v_tarea, v_maria);

  insert into tareas (iglesia_id, culto_id, categoria, tipo, formato, momento, creada_por, titulo)
    values (v_iglesia, v_culto, 'redes', 'diseno', 'carrusel', 'despues', v_lider, 'Carrusel con frases del culto')
    returning id into v_tarea;
  insert into tarea_asignados values (v_iglesia, v_tarea, v_maria), (v_iglesia, v_tarea, v_lucia);

  insert into tareas (iglesia_id, culto_id, categoria, tipo, formato, momento, creada_por, titulo)
    values (v_iglesia, v_culto, 'redes', 'reel', 'reel', 'despues', v_lider, 'Reel resumen del culto')
    returning id into v_tarea;
  insert into tarea_asignados values (v_iglesia, v_tarea, v_pedro);

  insert into tareas (iglesia_id, culto_id, categoria, tipo, formato, momento, para_todos, creada_por, titulo)
    values (v_iglesia, v_culto, 'redes', 'diseno', 'historia', 'despues', true, v_lider, 'Historia de agradecimiento');

  raise notice 'Listo: datos de prueba cargados. Culto el %', v_domingo;
end $$;
