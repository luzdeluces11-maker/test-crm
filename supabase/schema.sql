-- ============================================================================
--  Gestor de Clientes y Trabajos — Esquema de base de datos (Etapa 1)
-- ============================================================================
--  Cómo usarlo:
--    1) Supabase Dashboard -> SQL Editor -> New query
--    2) Pegá TODO este archivo y dale "Run".
--  Es idempotente: lo podés volver a correr sin romper nada.
--
--  Nota sobre seguridad (RLS):
--    Estamos en modo TEST sin login, así que las políticas permiten acceso
--    a cualquiera con la clave anon. Más abajo está, comentada, la versión
--    multiusuario (atada a auth.uid()) para activar cuando sumemos Auth.
-- ============================================================================

-- Extensión para generar UUIDs (suele venir activa en Supabase).
create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
--  Tabla: clientes
-- ----------------------------------------------------------------------------
create table if not exists public.clientes (
  id           uuid primary key default gen_random_uuid(),
  razon_social text not null,
  cuit         text,
  rubro        text,
  sitio_web    text,
  direccion    text,
  estado       text not null default 'Prospecto'
               check (estado in ('Activo', 'Inactivo', 'Prospecto')),
  notas        text,
  created_at   timestamptz not null default now()
);

create index if not exists idx_clientes_estado on public.clientes (estado);
create index if not exists idx_clientes_rubro  on public.clientes (rubro);

-- ----------------------------------------------------------------------------
--  Tabla: contactos (varios por cliente)
-- ----------------------------------------------------------------------------
create table if not exists public.contactos (
  id         uuid primary key default gen_random_uuid(),
  cliente_id uuid not null references public.clientes (id) on delete cascade,
  nombre     text not null,
  rol        text,
  email      text,
  telefono   text,
  principal  boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_contactos_cliente on public.contactos (cliente_id);

-- ----------------------------------------------------------------------------
--  Tabla: trabajos (proyectos, vinculados a un cliente)
-- ----------------------------------------------------------------------------
create table if not exists public.trabajos (
  id              uuid primary key default gen_random_uuid(),
  cliente_id      uuid not null references public.clientes (id) on delete cascade,
  titulo          text not null,
  descripcion     text,
  tipo            text not null default 'Consultoría'
                  check (tipo in ('Consultoría', 'Desarrollo', 'Soporte',
                                  'Implementación', 'Capacitación', 'Análisis')),
  area_tecnologia text,
  estado          text not null default 'Pendiente'
                  check (estado in ('Pendiente', 'En progreso', 'En espera',
                                    'Completado', 'Facturado', 'Cancelado')),
  prioridad       text not null default 'Media'
                  check (prioridad in ('Alta', 'Media', 'Baja')),
  fecha_inicio    date,
  fecha_limite    date,
  fecha_fin       date,
  created_at      timestamptz not null default now()
);

create index if not exists idx_trabajos_cliente   on public.trabajos (cliente_id);
create index if not exists idx_trabajos_estado    on public.trabajos (estado);
create index if not exists idx_trabajos_tipo      on public.trabajos (tipo);
create index if not exists idx_trabajos_prioridad on public.trabajos (prioridad);
create index if not exists idx_trabajos_limite    on public.trabajos (fecha_limite);

-- ----------------------------------------------------------------------------
--  Tabla: registros_trabajo (bitácora cronológica del trabajo)
-- ----------------------------------------------------------------------------
create table if not exists public.registros_trabajo (
  id          uuid primary key default gen_random_uuid(),
  trabajo_id  uuid not null references public.trabajos (id) on delete cascade,
  fecha       date not null default current_date,
  descripcion text not null,
  horas       numeric(6,2),          -- OPCIONAL
  facturable  boolean not null default false,  -- OPCIONAL
  created_at  timestamptz not null default now()
);

create index if not exists idx_registros_trabajo on public.registros_trabajo (trabajo_id);

-- ============================================================================
--  ROW LEVEL SECURITY — MODO TEST (sin login)
-- ============================================================================
--  Activamos RLS en todas las tablas y dejamos una política permisiva.
--  Esto permite que la app funcione con la clave anon mientras testeás.
-- ----------------------------------------------------------------------------
alter table public.clientes          enable row level security;
alter table public.contactos         enable row level security;
alter table public.trabajos          enable row level security;
alter table public.registros_trabajo enable row level security;

-- Política "todo permitido" para anon y authenticated (solo para testing).
do $$
declare
  t text;
begin
  foreach t in array array['clientes', 'contactos', 'trabajos', 'registros_trabajo']
  loop
    execute format('drop policy if exists "test_acceso_total" on public.%I;', t);
    execute format(
      'create policy "test_acceso_total" on public.%I
         for all
         to anon, authenticated
         using (true)
         with check (true);', t);
  end loop;
end $$;

-- ============================================================================
--  >>> MULTIUSUARIO (FUTURO) — descomentar cuando sumemos Supabase Auth <<<
-- ============================================================================
--  Pasos para migrar:
--    1) Agregar la columna user_id a cada tabla:
--
--       alter table public.clientes          add column user_id uuid references auth.users (id) default auth.uid();
--       alter table public.contactos         add column user_id uuid references auth.users (id) default auth.uid();
--       alter table public.trabajos          add column user_id uuid references auth.users (id) default auth.uid();
--       alter table public.registros_trabajo add column user_id uuid references auth.users (id) default auth.uid();
--
--    2) Borrar la política de test y crear las que atan cada fila a su dueño:
--
--       do $$
--       declare t text;
--       begin
--         foreach t in array array['clientes','contactos','trabajos','registros_trabajo']
--         loop
--           execute format('drop policy if exists "test_acceso_total" on public.%I;', t);
--           execute format(
--             'create policy "dueño_lee"     on public.%I for select using (auth.uid() = user_id);', t);
--           execute format(
--             'create policy "dueño_inserta" on public.%I for insert with check (auth.uid() = user_id);', t);
--           execute format(
--             'create policy "dueño_edita"   on public.%I for update using (auth.uid() = user_id) with check (auth.uid() = user_id);', t);
--           execute format(
--             'create policy "dueño_borra"   on public.%I for delete using (auth.uid() = user_id);', t);
--         end loop;
--       end $$;
-- ============================================================================
