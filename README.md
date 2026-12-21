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

## Publicación

Cada cambio en `main` se compila solo (GitHub Actions, `.github/workflows/deploy.yml`): el resultado queda en la rama `deploy` y se sube por FTP a DonWeb. Para la subida hay que cargar los secrets `FTP_SERVER`, `FTP_USERNAME`, `FTP_PASSWORD` y `FTP_DIR` en Settings → Secrets and variables → Actions. Para volver a publicar sin cambios: Actions → Compilar para DonWeb → Run workflow.

## Pendientes de completar (src/config.js)

- Número de WhatsApp real (`whatsapp` y `whatsappDisplay`)
- Email que recibe el formulario (`email`). La primera consulta dispara un mail de FormSubmit para activarlo.
- URL de la tienda online (`storeUrl`). Mientras esté vacía, la página muestra "Próximamente".
- Reseñas de clientes en `src/components/home/Reviews.jsx`: son de ejemplo, reemplazar por reseñas reales.
- Logos oficiales de las marcas (hoy se muestran los nombres en texto) y foto real de botellas para la sección de la tienda.

## Marca

Colores, tipografías (Barlow Condensed / Barlow) y logos tomados del Manual de Marca v1.0.
