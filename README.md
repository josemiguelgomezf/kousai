# Kousai Tees & Hoodies

## Rotacion de productos (escalable)
Toda la configuracion de catalogo esta centralizada en:

- `src/data/products.ts`

### Que se cambia ahi
- `catalogConfig.activeRotationId`: define que rotacion esta activa.
- `rotations[...].productOrder`: controla el orden de salida.
- `rotations[...].products[productId].price`: cambia precios.
- `rotations[...].products[productId].image`: cambia imagenes.
- `rotations[...].products[productId].enabled`: oculta/muestra productos.

Las imagenes de produccion deben vivir en `public/images/...`.

## Stripe (integrado, apagado por defecto)
Variables en `.env`:

- `VITE_STRIPE_ENABLED=false`
- `VITE_STRIPE_PUBLISHABLE_KEY=pk_live_o_pk_test`
- `VITE_STRIPE_CHECKOUT_URL=/api/stripe/checkout-session`
- `STRIPE_SECRET_KEY=sk_live_o_sk_test`
- `APP_BASE_URL=http://localhost:4173`
- `PORT=4173`

Con `VITE_STRIPE_ENABLED=false`, el checkout muestra aviso y no redirige.

Con `VITE_STRIPE_ENABLED=true`, el frontend:
1. Llama a `VITE_STRIPE_CHECKOUT_URL` con los items.
2. Espera `{ "sessionId": "..." }`.
3. Redirige a Stripe Checkout.

## Backend en dist
- El backend Node se define en `server/server.mjs`.
- `npm run build` compila frontend y copia backend a `dist/server.mjs`.
- Puedes desplegar la carpeta `dist` y arrancar con `npm run start:dist`.
- Endpoint Stripe backend: `POST /api/stripe/checkout-session`.

## Scripts
- `npm run dev`
- `npm run build`
- `npm run start:dist`
- `npm run test`
