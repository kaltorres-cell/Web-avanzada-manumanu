# Manu Manu conectado a Firebase

Este proyecto Angular ya quedó integrado con Firebase:

- Firebase Authentication: login, registro y recuperación de contraseña.
- Cloud Firestore: productos, categorías, banners, slides, combos, usuarios, carrito y pedidos.
- Firebase Storage: imágenes nuevas que suba la administradora.
- Datos iniciales: si la colección `products` está vacía, la app crea productos, banners, slides y combos de ejemplo usando las imágenes de `src/assets`.

## Credenciales administradoras

Los correos con rol admin están en:

`src/app/shared/services/auth.service.ts`

Por defecto:

- `admin@manumanu.com`
- `karen@manumanu.com`

Para que un admin funcione:

1. Registra el correo desde la app.
2. La app lo guardará en Firestore con rol `admin` automáticamente.
3. Entra con ese correo y ya podrás crear, editar y eliminar productos.

## Colecciones usadas en Firestore

- `users`
- `products`
- `categories`
- `slides`
- `combos`
- `banners`
- `cart/{userId}/items`
- `orders`

## Comandos

Instalar dependencias:

```bash
npm install
```

Levantar el proyecto:

```bash
npm start
```

Crear versión final:

```bash
npm run build
```

## Reglas de Firebase

Incluí estos archivos:

- `firestore.rules`
- `storage.rules`
- `firebase.json`

Puedes subir reglas con Firebase CLI:

```bash
firebase deploy --only firestore:rules,storage
```

## Nota importante

No subas `node_modules` a tu entrega ni a GitHub. Este ZIP conserva el proyecto completo con código, assets, configuración y `package-lock.json`; en otra computadora solo ejecutas `npm install`.
