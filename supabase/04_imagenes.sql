-- Parte 11: imágenes de los diseños, guardadas DENTRO de la base de datos
-- (no usamos el almacenamiento de archivos de Supabase).
-- Cada imagen llega ya comprimida desde el teléfono (máx. ~350 KB) y se
-- guarda como texto (base64). Solo el servidor de la app puede leerlas.
--
-- Cómo usarlo: Supabase → SQL Editor → New query → pegar todo → Run.

create table if not exists imagenes (
  id          uuid primary key default gen_random_uuid(),
  iglesia_id  uuid not null references iglesias(id) on delete cascade,
  entrega_id  uuid not null references entregas(id) on delete cascade,
  orden       int  not null,                  -- 1, 2, 3… (láminas del carrusel)
  tipo        text not null default 'image/jpeg' check (tipo = 'image/jpeg'),
  ancho       int,
  alto        int,
  peso        int  not null,                  -- en bytes
  datos       text not null,                  -- la imagen en base64
  creada_en   timestamptz not null default now(),
  unique (entrega_id, orden),
  check (peso <= 600000)
);

create index if not exists imagenes_entrega_idx on imagenes (entrega_id);
create index if not exists entregas_tarea_idx on entregas (tarea_id, version desc);
create index if not exists revisiones_entrega_idx on revisiones (entrega_id, creada_en desc);

-- Igual que las demás tablas: nadie desde fuera, solo la app con su clave secreta.
alter table imagenes enable row level security;
