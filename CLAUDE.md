# CLAUDE.md

Este archivo le da guía a Claude Code (claude.ai/code) al trabajar con código en este repositorio.

@AGENTS.md

## Descripción del proyecto

"The Barber Cartel" (El Cartel) — un sistema de gestión para una barbería: panel de administración, portal de barberos y portal de clientes, todo en una sola app con Next.js App Router, respaldada por Supabase (Postgres + Auth). El texto de la interfaz, los comentarios del código y el esquema de la base de datos están todos en español.

## Comandos

- `npm run dev` — inicia el servidor de desarrollo (http://localhost:3000)
- `npm run build` — build de producción
- `npm run start` — ejecuta el build de producción
- `npm run lint` — ESLint (flat config: reglas de `eslint-config-next` core-web-vitals + typescript)

No hay suite de tests en este repo — no hay ningún runner de Jest/Vitest/Playwright configurado (`@playwright/test` aparece en `package-lock.json` solo como dependencia transitiva de otro paquete, no como herramienta del proyecto). No asumas que `npm test` funciona.

## Next.js 16: revisar la documentación incluida antes de tocar código del framework

Este repo fija `next@16.2.1`, una versión más nueva que la mayoría de los datos de entrenamiento — ver [AGENTS.md](AGENTS.md). El paquete incluye documentación real en `node_modules/next/dist/docs/01-app/`; conviene revisar la página correspondiente ahí antes de confiar en la forma de la API que se recuerde de memoria. Dos cosas que ya generaron confusión:

- **`middleware.ts` ahora se llama Proxy** (`proxy.ts`) desde Next 16; misma funcionalidad, nueva convención de nombre. Este repo todavía tiene el archivo en [middleware.ts](middleware.ts) con el nombre antiguo — funciona, pero si se agrega lógica nueva de tipo proxy hay que tener en cuenta que la documentación/convención actual lo llama `proxy.ts`.
- Las mutaciones de datos están documentadas como "Server Functions" (`01-app/01-getting-started/07-mutating-data.md`); "Server Action" es el subconjunto específico para formularios/mutaciones. Este código llama a los server actions directamente desde event handlers (`await algunaAction(...)` dentro de un componente `'use client'`) en lugar de usar `useActionState` o la convención de nombrar props `xxxAction` que muestra la documentación actual — hay que seguir el estilo ya existente en el código, no el de los ejemplos de la documentación.

## Arquitectura

### Patrón de módulo por feature

Cada ruta de nivel superior bajo `app/` (`reservas`, `clientes`, `productos`, `ventas`, `empleados`, `sucursales`, `servicios`, `resenas`, `compras`, `mensajes`, `configuracion`, `asistencia`, `barberos`, `mi-dia`, `mis-reportes`, `reportes`) sigue la misma estructura de tres partes:

- **`page.tsx`** — Server Component asíncrono. Crea un cliente de Supabase para servidor, llama a `auth.getUser()`, obtiene los datos que la página necesita directamente vía `.from(...).select(...)`, y renderiza un componente cliente pasándole esos datos como props. Las verificaciones de auth/rol y los redirects (`redirect('/login')`, `redirect('/mi-dia')`, etc.) ocurren acá.
- **`actions.ts`** — módulo `'use server'` con las mutaciones de ese feature. Cada action vuelve a obtener el usuario actual con `auth.getUser()` por su cuenta (nunca confía en una identidad pasada desde el cliente), realiza la mutación en Supabase, llama a `revalidatePath(...)` para cada ruta que muestre esos datos, y devuelve `{ error: string }` en caso de falla — el éxito es un `redirect(...)` o un retorno `{ success: true }`, según lo cual quien llama decide qué hacer.
- **`components/<Feature>Client.tsx`** — componente `'use client'` que maneja el estado local de la UI (texto de búsqueda/filtro, qué modal está abierto, flags de loading/error) e importa y llama a los server actions desde `../actions`. Los formularios de crear/editar viven en sus propios componentes modal (p. ej. `ClienteModal.tsx`, `NuevaReservaModal.tsx`) que envuelven la llamada a la action en un `handleSubmit(formData)` local y manejan `isLoading`/`errorMsg` a mano.

Para features nuevas conviene seguir esta misma estructura en lugar de introducir un patrón distinto.

### Auth y clientes de Supabase

Hay tres factories de cliente distintas en `utils/supabase/`, cada una con un solo propósito — no conviene mezclarlas:

- **[server.ts](utils/supabase/server.ts)** — clave anon, ligado a cookies vía `next/headers`. Se usa desde Server Components y Server Actions; es el que usa casi todo el código.
- **[middleware.ts](utils/supabase/middleware.ts)** — `updateSession()`, invocado desde el [middleware.ts](middleware.ts) raíz en cada request (el matcher excluye `api`, assets estáticos/de imagen, favicon/sitemap/robots). Refresca la cookie de sesión, redirige a usuarios no autenticados a `/login`, y redirige a usuarios ya autenticados fuera de `/login`.
- **[admin.ts](utils/supabase/admin.ts)** — clave service-role, se salta RLS. Solo debe llamarse desde server actions (p. ej. `signup` en [app/login/actions.ts](app/login/actions.ts) lo usa para crear usuarios pre-confirmados). Nunca debe llegar a código empaquetado para el cliente.

### Roles y navegación

Tres roles: `Administrador`, `Barbero`, e implícitamente `Cliente` (cualquiera que no tenga ninguno de los otros dos). Los roles se resuelven en cada request en [app/layout.tsx](app/layout.tsx) mediante un join `usuario -> usuario_rol -> rol` y se pasan hacia abajo como `userRoles: string[]` a [Navigation](app/components/navigation.tsx), que renderiza condicionalmente secciones del menú según los booleanos `isAdmin`/`isBarbero`. Cada página vuelve a verificar los roles por su cuenta (ver [app/page.tsx](app/page.tsx)) en lugar de depender de que el menú esté oculto como control de acceso — ocultar un link es UX, no autorización.

### Capa de datos

No hay ORM ni archivos de migración en este repo — el esquema vive directamente en el proyecto de Supabase y se consulta mediante llamadas al query builder de `@supabase/supabase-js` distribuidas por los archivos `page.tsx`/`actions.ts`. Tablas realmente en uso (en español, snake_case): `usuario`, `usuario_rol`, `rol`, `cliente`, `sucursal`, `usuario_sucursal`, `servicio`, `producto`, `inventario_producto`, `venta`, `detalle_venta`, `pago`, `reserva`, `resena_barbero`, `mensaje_personal`, `asistencia`, `configuracion_comision`, `perfiles`. Las claves primarias siguen el patrón `id_<tabla>` (p. ej. `id_usuario`, `id_reserva`). No existe un archivo de tipos generado para la base de datos, así que los resultados de las queries suelen tipearse como `any` — esa es la convención existente, no un descuido a "corregir" silenciosamente archivo por archivo de paso.

### Estilos

Tailwind CSS v4, configuración CSS-first — no hay `tailwind.config.*`; los tokens de tema se declaran en [app/globals.css](app/globals.css) vía `@theme inline`. Los tokens personalizados (`brand-black`, `brand-plomo`, `brand-plomo-light`, `brand-white`) resuelven a variables CSS que cambian entre una paleta oscura (`:root`, por defecto) y una clara (clase `.light-theme` en `<html>`). El cambio de tema está hecho a mano en [Providers.tsx](app/components/Providers.tsx) (lee/escribe `localStorage`, alterna la clase `light-theme`) — no se usa `next-themes` ni nada parecido. Las utilidades de Tailwind con sufijo de opacidad (`text-brand-white/50`, `bg-red-500/10`, …) no se remapean solas para la paleta clara, así que `globals.css` tiene un bloque largo de overrides manuales para `.light-theme` referenciando nombres de clases de utilidad puntuales; si se agrega una utilidad nueva de color de marca con sufijo de opacidad, probablemente haga falta un override equivalente ahí.

### Variables de entorno

`.env` (en gitignore) necesita `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, y `SUPABASE_SERVICE_ROLE_KEY`. La service-role key debe quedar confinada a código server-only del estilo de `utils/supabase/admin.ts`.

## Detalles a tener en cuenta

- [page.tsx](page.tsx) en la **raíz del repositorio** (fuera de `app/`) es un duplicado desactualizado de [app/page.tsx](app/page.tsx) — le faltan el import de `NotificationBell` y la lógica de redirect de `isBarbero` que sí tiene la página principal real. Next.js no enruta hacia él porque está fuera de `app/`, pero conviene no confundir los dos archivos al editar la página principal.
