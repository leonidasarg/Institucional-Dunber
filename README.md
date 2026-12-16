# Dunber S.A. · Web institucional

Sitio institucional de Dunber S.A., distribuidora de bebidas de La Rioja y distribuidor oficial de Coca-Cola en el interior provincial (depósitos en Chepes, Chamical, Villa Unión y Milagro).

## Stack

- React 18 + Vite, React Router (Inicio, Nosotros, Compra online, Contacto)
- anime.js 4 para el camión del hero, el mapa y los contadores
- Fondo de partículas propio (Canvas 2D, misma API que `<Particles />` de React Bits)
- Formulario de contacto con FormSubmit (sin backend) + WhatsApp

## Desarrollo

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # genera dist/
```

## Publicación en DonWeb

La web se publica sola en el hosting de DonWeb cada vez que se actualiza `main`: la GitHub Action
`.github/workflows/deploy-donweb.yml` compila el sitio y sube `dist/` a `public_html/` por FTP (con TLS).
`public/.htaccess` resuelve las rutas del SPA (`/contacto`, `/nosotros`…), la caché y la compresión.

### Migración desde Vercel (una sola vez)

1. **Crear la cuenta FTP** en el panel de DonWeb (cPanel → Cuentas FTP) y anotar servidor, usuario y contraseña.
2. **Cargar los secretos en GitHub**: Settings → Secrets and variables → Actions → *New repository secret*:
   `DONWEB_FTP_SERVER`, `DONWEB_FTP_USERNAME`, `DONWEB_FTP_PASSWORD`.
3. **Primera publicación**: pestaña *Actions* → *Publicar en DonWeb* → *Run workflow*.
   Revisar el sitio con la URL temporal o el dominio de prueba que da DonWeb.
4. **Apuntar el dominio a DonWeb**: en el registro del dominio (NIC Argentina para `.com.ar`) cambiar los
   DNS a los de DonWeb, o en la zona DNS actual cambiar los registros `A`/`CNAME` a la IP del hosting.
   El cambio puede tardar hasta 24-48 h.
5. **Activar el SSL** en cPanel (AutoSSL / Let's Encrypt) cuando el dominio ya apunte a DonWeb, y después
   descomentar el bloque *HTTPS* de `public/.htaccess` para redirigir todo a `https://`.
6. **Dar de baja Vercel**: con la web andando en DonWeb, quitar el dominio del proyecto en Vercel, desconectar
   el repositorio (o borrar el proyecto) y eliminar `vercel.json`.

Si la subida falla con un error de TLS, cambiar `protocol: ftps` por `protocol: ftp` en el workflow.

## Pendientes de completar (src/config.js)

- Número de WhatsApp real (`whatsapp` y `whatsappDisplay`)
- Email que recibe el formulario (`email`). La primera consulta dispara un mail de FormSubmit para activarlo.
- URL de la tienda online (`storeUrl`). Mientras esté vacía, la página muestra "Próximamente".
- Reseñas de clientes en `src/components/home/Reviews.jsx`: son de ejemplo, reemplazar por reseñas reales.
- Logos oficiales de las marcas (hoy se muestran los nombres en texto) y foto real de botellas para la sección de la tienda.

## Marca

Colores, tipografías (Barlow Condensed / Barlow) y logos tomados del Manual de Marca v1.0.
