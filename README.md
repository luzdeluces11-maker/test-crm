# Gestor de Clientes y Trabajos

Herramienta personal (un solo usuario) para gestionar clientes, los trabajos/proyectos
que hago para cada uno, su estado y una vista general de todo lo que tengo en curso.

**Stack:** Next.js 14 (App Router) · TypeScript · Tailwind CSS · shadcn/ui · Supabase (Postgres) · Vercel.

> Estado actual: **Etapa 1** — estructura base + conexión a Supabase. Sin login (modo test).
> Próximas etapas: 2) Clientes + Contactos · 3) Trabajos + Bitácora · 4) Dashboard · 5) Opcionales (Facturación / Extras).

---

## 1. Requisitos previos

- **Node.js 20 LTS** (o superior). Descargalo de https://nodejs.org y reiniciá la terminal.
  Verificá con:
  ```bash
  node -v
  npm -v
  ```
- Una cuenta gratuita en **Supabase**: https://supabase.com

---

## 2. Instalar dependencias

Parado en la carpeta del proyecto:

```bash
npm install
```

---

## 3. Crear el proyecto en Supabase y la base de datos

1. Entrá a https://supabase.com → **New project** (elegí nombre, contraseña y región, ej. South America).
2. Cuando esté listo, andá a **SQL Editor → New query**.
3. Abrí el archivo [`supabase/schema.sql`](supabase/schema.sql) de este repo, copiá **todo** su contenido,
   pegalo en el editor y dale **Run**. Esto crea las tablas y las políticas de acceso (modo test).

---

## 4. Configurar las variables de entorno

1. En Supabase: **Project Settings → API**. Vas a necesitar:
   - **Project URL**
   - **anon public** key
2. En la raíz del proyecto, copiá el archivo de ejemplo:
   ```bash
   # Windows (PowerShell)
   Copy-Item .env.local.example .env.local

   # Mac / Linux
   cp .env.local.example .env.local
   ```
3. Editá `.env.local` y completá:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOi...
   ```

> ⚠️ `.env.local` **no se sube al repo** (está en `.gitignore`).

---

## 5. Correr en local

```bash
npm run dev
```

Abrí http://localhost:3000. Te lleva al **Dashboard**:

- Si falta `.env.local` → ves un cartel amarillo de "Falta configurar Supabase".
- Si falta correr el SQL → cartel rojo con el detalle del error.
- Si está todo bien → cartel verde **"Conexión con Supabase OK"**.

---

## 6. Desplegar en Vercel

1. Subí el proyecto a un repo de GitHub.
2. Entrá a https://vercel.com → **Add New… → Project** → importá el repo.
3. En **Environment Variables**, cargá las mismas dos claves del `.env.local`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. **Deploy**. Vercel detecta Next.js automáticamente.

---

## Estructura del proyecto

```
app/
  (app)/                 # Sección principal con la navegación lateral
    layout.tsx           # Layout con sidebar
    dashboard/page.tsx   # Pantalla de inicio (prueba la conexión a Supabase)
    clientes/page.tsx    # (Etapa 2)
    trabajos/page.tsx    # (Etapa 3)
  globals.css            # Estilos base + variables de shadcn/ui
  layout.tsx             # Layout raíz (idioma es-AR)
  page.tsx               # Redirige a /dashboard
components/
  layout/sidebar.tsx     # Navegación
  ui/                    # Componentes de shadcn/ui (button, card, ...)
lib/
  supabase/client.ts     # Cliente Supabase para el navegador
  supabase/server.ts     # Cliente Supabase para el servidor
  types.ts               # Tipos del dominio (Cliente, Trabajo, etc.)
  utils.ts               # helper cn()
supabase/
  schema.sql             # Script para crear tablas + RLS
```

---

## Agregar más componentes de shadcn/ui (opcional)

Cuando avancemos, sumaremos componentes (table, dialog, select, badge, etc.).
Se pueden agregar con el CLI (requiere Node):

```bash
npx shadcn@latest add table dialog select badge input label textarea
```

Ya está configurado en [`components.json`](components.json).
