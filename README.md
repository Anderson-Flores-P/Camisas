# Wave Club — tienda de camisas

Aplicación web para mostrar y administrar un catálogo de camisas. Está construida con Next.js 16 (App Router) y React 19. Puede conectarse a Supabase para guardar productos, variantes, categorías, pedidos y fotos; también incluye datos de ejemplo para trabajar sin configurar Supabase.

## Requisitos

- Node.js compatible con Next.js 16 (20.9 o superior)
- npm
- Supabase opcional (para persistencia compartida y almacenamiento de fotos)

## Desarrollo local

```bash
npm install
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000). Para generar y ejecutar una compilación de producción:

```bash
npm run build
npm start
```

## Cloudflare Workers

Esta aplicación utiliza rutas de servidor. Para desplegarla con OpenNext, crea un proyecto de **Workers** conectado al repositorio. La configuración está en `wrangler.jsonc` y `open-next.config.ts`.

En la configuración de compilación de Workers usa `npm run cf:build` como comando de build y `npx wrangler deploy` como comando de despliegue. Configura las variables de entorno indicadas abajo en Cloudflare. Las variables `NEXT_PUBLIC_` deben estar disponibles durante el build.

Para generar el paquete localmente ejecuta `npm run cf:build`. OpenNext recomienda Linux o WSL para compilar desde Windows.

## Configuración

Copia `.env.example` a `.env.local` y configura las variables:

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu-clave-anon
ADMIN_KEY=una-clave-larga-y-aleatoria
```

Las dos variables de Supabase habilitan la conexión de la tienda y el panel. `ADMIN_KEY` protege el acceso a `/admin`; se valida en el servidor y no debe llevar el prefijo `NEXT_PUBLIC_`. Si no configuras Supabase, la portada usa datos de muestra y el panel guarda sus cambios en `localStorage` del navegador, así que esos cambios no se comparten entre dispositivos.

## Supabase

En el SQL Editor del proyecto, aplica los archivos en este orden:

1. `supabase/schema.sql` — productos, variantes y pedidos.
2. `supabase/migracion.sql` — columnas adicionales usadas por la aplicación.
3. `supabase/categorias_tabla.sql` — tabla y datos iniciales de categorías.
4. `supabase/storage.sql` — bucket público `fotos` para imágenes.
5. `supabase/seguridad_rls.sql` — políticas RLS de las tablas y el bucket.

`supabase/categorias.sql` y `supabase/ubicacion.sql` contienen cambios complementarios. `supabase/propuesta_rls_admin.sql` es una propuesta de endurecimiento que requiere adaptar la autenticación de Supabase; no la apliques como si el login actual del panel ya usara usuarios de Supabase.

## Funciones

- **Tienda (`/`)**: muestra productos, destacados, categorías, precio, tallas y stock; incluye selección de color y talla.
- **Ficha (`/producto/[id]`)**: presenta el detalle de un producto y permite iniciar un pedido.
- **Panel (`/admin`)**: inicia sesión con `ADMIN_KEY` y permite administrar productos, categorías, imágenes, variantes/stock y pedidos.
- **Fotos**: el panel reduce las imágenes antes de subirlas al bucket `fotos` de Supabase Storage.
- **Pedidos**: se guardan en Supabase cuando está configurado; sin conexión se muestran mensajes de maqueta.

## Diseño de la tienda

La portada y las fichas comparten una identidad visual en tonos `#C9F0FB`, `#B4D8F2`, `#99BDDD`, `#86A3CE` y `#6E87BC`. La experiencia organiza la colección con una campaña destacada, navegación por categorías, búsqueda y fichas de producto con selección de talla y pedido.

En `/propuestas` está la vista final Denim clásico (opción 5), aplicada a la tienda de ejemplo.

## Estructura principal

```text
app/                    Rutas, páginas y componentes de Next.js
app/api/admin/          Rutas de inicio, consulta y cierre de sesión
lib/                    Cliente de Supabase, datos de muestra y autenticación
supabase/               Esquema, migraciones y políticas SQL
scripts/                Utilidades del proyecto
tests/                  Pruebas automatizadas existentes
index.html              Maqueta estática anterior
script.js, styles.css   Recursos de esa maqueta
```

La aplicación vigente es la de `app/`. `index.html`, `script.js` y `styles.css` pertenecen a una maqueta estática anterior y no son el punto de entrada de Next.js.

## Comandos disponibles

| Comando | Acción |
| --- | --- |
| `npm run dev` | Inicia Next.js en modo desarrollo. |
| `npm run build` | Genera la compilación de producción. |
| `npm start` | Sirve la compilación generada. |

El `package.json` no define actualmente un comando `npm test`; los archivos de `tests/` son pruebas existentes que pueden ejecutarse con Node según su contenido.
