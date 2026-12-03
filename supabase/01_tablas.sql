-- =====================================================================
-- Casa de Fe App · Parte 4 · Tablas de la base de datos
-- Cómo usarlo: copia TODO este archivo y pégalo en Supabase >
-- SQL Editor > New query, y pulsa "Run". Se puede correr una sola vez.
-- =====================================================================

-- Herramienta para cifrar los PIN (bcrypt). Supabase ya la trae.
create extension if not exists pgcrypto with schema extensions;

-- ---------- Iglesias ----------
create table iglesias (
  id         uuid primary key default gen_random_uuid(),
  nombre     text not null unique,
  creada_en  timestamptz not null default now()
);

-- ---------- Personas del equipo ----------
create table usuarios (
  id                 uuid primary key default gen_random_uuid(),
  iglesia_id         uuid not null references iglesias(id) on delete cascade,
  nombre             text not null,
  rol                text not null default 'miembro' check (rol in ('miembro', 'lider')),
  area               text,                       -- fotografía, video, diseño...
  pin_hash           text not null,              -- el PIN cifrado, nunca el PIN real
  activo             boolean not null default true,
  intentos_fallidos  int not null default 0,
  bloqueado_hasta    timestamptz,
  creado_en          timestamptz not null default now(),
  unique (iglesia_id, nombre)
);

-- ---------- Cultos ----------
create table cultos (
  id          uuid primary key default gen_random_uuid(),
  iglesia_id  uuid not null references iglesias(id) on delete cascade,
  fecha       date not null,
  titulo      text not null,
  creado_por  uuid references usuarios(id) on delete set null,
  creado_en   timestamptz not null default now()
);
create index cultos_por_fecha on cultos (iglesia_id, fecha);

-- ---------- Tareas ----------
-- categoria: 'servicio' (antes y durante el culto) o 'redes' (después)
-- tipo (servicio): protocolo, pantalla, fotos, video, anotaciones, otra
-- tipo (redes):    diseno (post/historia/carrusel) o reel (video editado)
-- estado servicio: pendiente -> hecha
-- estado redes:    pendiente -> en_revision -> aprobada | cambios_pedidos
create table tareas (
  id              uuid primary key default gen_random_uuid(),
  iglesia_id      uuid not null references iglesias(id) on delete cascade,
  culto_id        uuid not null references cultos(id) on delete cascade,
  categoria       text not null check (categoria in ('servicio', 'redes')),
  tipo            text not null check (tipo in
                    ('protocolo', 'pantalla', 'fotos', 'video', 'anotaciones', 'otra', 'diseno', 'reel')),
  formato         text check (formato in ('reel', 'historia', 'post', 'carrusel')),
  titulo          text,
  nota            text,
  momento         text not null check (momento in ('antes', 'despues')),
  para_todos      boolean not null default false,
  estado          text not null default 'pendiente' check (estado in
                    ('pendiente', 'hecha', 'en_revision', 'aprobada', 'cambios_pedidos')),
  enlace          text,            -- enlace de Drive/Dropbox (fotos y video)
  creada_por      uuid references usuarios(id) on delete set null,
  completada_por  uuid references usuarios(id) on delete set null,
  completada_en   timestamptz,
  creada_en       timestamptz not null default now(),

  -- Reglas para que los datos siempre tengan sentido:
  check ((categoria = 'redes') = (tipo in ('diseno', 'reel'))),
  check (tipo <> 'diseno' or formato in ('historia', 'post', 'carrusel')),
  check (tipo <> 'reel' or formato = 'reel'),
  check (categoria = 'redes' or formato is null),
  check (categoria = 'servicio' and estado in ('pendiente', 'hecha')
         or categoria = 'redes' and estado <> 'hecha')
);
create index tareas_por_culto on tareas (iglesia_id, culto_id);

-- ---------- A quién se asignó cada tarea ----------
create table tarea_asignados (
  iglesia_id  uuid not null references iglesias(id) on delete cascade,
  tarea_id    uuid not null references tareas(id) on delete cascade,
  usuario_id  uuid not null references usuarios(id) on delete cascade,
  primary key (tarea_id, usuario_id)
);
create index asignados_por_usuario on tarea_asignados (usuario_id);

-- ---------- Entregas (cada versión de un diseño, o las notas de la prédica) ----------
create table entregas (
  id           uuid primary key default gen_random_uuid(),
  iglesia_id   uuid not null references iglesias(id) on delete cascade,
  tarea_id     uuid not null references tareas(id) on delete cascade,
  usuario_id   uuid references usuarios(id) on delete set null,
  version      int not null default 1,
  imagenes     text[] not null default '{}',  -- rutas en el almacenamiento privado
  enlace       text,                          -- enlace del reel
  caption      text,
  notas_texto  text,                          -- notas de la prédica
  creada_en    timestamptz not null default now(),
  unique (tarea_id, version)
);

-- ---------- Revisiones del líder ----------
create table revisiones (
  id          uuid primary key default gen_random_uuid(),
  iglesia_id  uuid not null references iglesias(id) on delete cascade,
  entrega_id  uuid not null references entregas(id) on delete cascade,
  revisor_id  uuid references usuarios(id) on delete set null,
  decision    text not null check (decision in ('aprobada', 'cambios_pedidos')),
  comentario  text,
  creada_en   timestamptz not null default now()
);

-- ---------- Teléfonos que reciben avisos ----------
create table suscripciones_push (
  id          uuid primary key default gen_random_uuid(),
  iglesia_id  uuid not null references iglesias(id) on delete cascade,
  usuario_id  uuid not null references usuarios(id) on delete cascade,
  endpoint    text not null unique,
  claves      jsonb not null,               -- { p256dh, auth }
  creada_en   timestamptz not null default now()
);

-- ---------- Seguridad ----------
-- Se "cierran con llave" todas las tablas: nadie puede leerlas desde
-- fuera. Solo nuestro servidor (con la clave secreta) puede usarlas,
-- y es el servidor quien revisa los permisos de cada persona.
alter table iglesias           enable row level security;
alter table usuarios           enable row level security;
alter table cultos             enable row level security;
alter table tareas             enable row level security;
alter table tarea_asignados    enable row level security;
alter table entregas           enable row level security;
alter table revisiones         enable row level security;
alter table suscripciones_push enable row level security;
