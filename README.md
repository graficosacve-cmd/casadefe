# Casa de Fe App

App web instalable (PWA) para el equipo de multimedia de la Iglesia Casa de Fe.
Sirve para organizar las tareas de cada culto y aprobar los diseños antes de publicarlos en Instagram.

**Dirección de la app:** https://casadefemedia.vercel.app

---

## 1. Cómo se instala en el teléfono

**iPhone (Safari):**
1. Abre la dirección de la app en **Safari**.
2. Toca **Compartir** (el cuadrito con la flecha hacia arriba).
3. Elige **«Añadir a pantalla de inicio»** y toca **Añadir**.
4. Abre la app desde el ícono nuevo.

**Android (Chrome):**
1. Abre la dirección de la app en **Chrome**.
2. Toca **⋮** (arriba a la derecha) y elige **«Instalar app»** o **«Añadir a pantalla de inicio»**.

**Avisos:** dentro de la app, ve a **Más → Activar avisos** y acepta.
En iPhone los avisos **solo funcionan si la app está instalada** en la pantalla de inicio (iOS 16.4 o más nuevo).

---

## 2. Cómo agregar personas al equipo

Solo un **líder** puede hacerlo, desde la misma app:

1. Entra con tu nombre y PIN.
2. Ve a **Más → Equipo → Agregar persona**.
3. Escribe el **nombre** (así lo buscará la persona al entrar), el **área** (opcional), elige el **rol** (Miembro o Líder) y un **PIN de 4 números**.
4. Toca **Agregar persona** y comparte el PIN con esa persona en privado.

En **Más → Equipo**, tocando a una persona, también puedes:
- cambiar su nombre, área o rol;
- ponerle un **PIN nuevo** (si lo olvidó);
- **desactivarla** (ya no podrá entrar, pero sus tareas pasadas se conservan) o volver a activarla.

> Si alguien escribe mal su PIN 5 veces, queda bloqueado 15 minutos. Después puede intentar de nuevo.

**Crear un culto:** **Más → Cultos**, elige la fecha, escribe el título y guarda.

---

## 3. Cómo publicar cambios

La app vive en **Vercel** (plan gratuito) y el código en **GitHub** (`graficosacve-cmd/casadefe`).

**Cada vez que se guarda un cambio en la rama `main` de GitHub, Vercel publica la app sola** en uno o dos minutos. No hay que hacer nada más.

Para ver si salió bien:
1. Entra a https://vercel.com y abre el proyecto.
2. En **Deployments**, la primera fila debe decir **Ready** (en verde).
3. Si dice **Error**, toca la fila para ver qué pasó. La versión anterior sigue funcionando mientras tanto.

**Volver a una versión anterior:** en **Deployments**, toca **⋯** en una versión que funcionaba y elige **Promote to Production** (o **Instant Rollback**).

---

## 4. Claves secretas (Environment Variables)

Las claves **nunca** se guardan en GitHub. Viven en Vercel, en **Settings → Environment Variables**, marcadas para **Production** y **Preview**:

| Nombre | Qué es |
|---|---|
| `SUPABASE_URL` | Dirección del proyecto de Supabase |
| `SUPABASE_SECRET_KEY` | Clave secreta de Supabase (empieza con `sb_secret_`) |
| `SESION_SECRETO` | Texto largo al azar para firmar las sesiones |
| `NEXT_PUBLIC_VAPID_PUBLICA` | Llave pública de los avisos |
| `VAPID_PRIVADA` | Llave privada de los avisos |
| `VAPID_CONTACTO` | Dirección de contacto para los avisos |

**Importante:** si cambias una clave en Vercel, después ve a **Deployments → ⋯ → Redeploy** para que la app la use.

Si cambias `SESION_SECRETO`, todos tendrán que volver a entrar.
Si cambias las llaves VAPID, todos tendrán que volver a activar los avisos.

---

## 5. Base de datos (Supabase)

Los archivos de la carpeta `supabase/` se pegan en **Supabase → SQL Editor → New query → Run**, en este orden, **solo una vez** al crear la base:

1. `01_tablas.sql`: crea las tablas.
2. `02_datos_prueba.sql`: personas y tareas de prueba (opcional).
3. `03_entrar.sql`: la entrada con nombre y PIN.
4. `04_imagenes.sql`: dónde se guardan las imágenes de los diseños.

**Personas de prueba:** ya se borraron. El archivo `02_datos_prueba.sql` solo sirve para una base nueva y vacía; no lo vuelvas a correr en la base real.

---|---|---|
| Daniel (prueba) | Líder | 1111 |
| María (prueba) | Miembro | 2222 |
| Pedro (prueba) | Miembro | 3333 |
| Lucía (prueba) | Miembro | 4444 |

---

## 6. Para programadores: verla en tu computadora

1. Instala Node.js (versión 20 o más nueva).
2. Copia `.env.example` como `.env.local` y llena los valores.
3. En la carpeta del proyecto ejecuta `npm install` (solo la primera vez).
4. Ejecuta `npm run dev` y abre http://localhost:3000

Tecnología: Next.js (App Router) + TypeScript + Tailwind CSS · Supabase (Postgres) · Vercel · Web Push.
El teléfono nunca habla directo con Supabase: todo pasa por el servidor, que revisa los permisos.
