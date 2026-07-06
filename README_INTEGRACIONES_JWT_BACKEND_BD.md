# Integraciones agregadas: JWT + Backend + Base de Datos

Este proyecto fue actualizado para cumplir con los requisitos de la materia:

- **Validaciones JWT** para proteger rutas privadas.
- **Backend con Node.js + Express**.
- **Base de datos SQLite con Sequelize**.
- **Login y registro conectados al backend**.
- **Middleware de seguridad** para validar token JWT.
- **Roles**: `admin` y `user`.

## Estructura agregada

```txt
backend/
  src/
    config/database.js
    controllers/auth.controller.js
    controllers/product.controller.js
    middlewares/authJwt.js
    models/User.js
    models/Product.js
    routes/auth.routes.js
    routes/product.routes.js
    seed.js
    server.js
```

## Cómo ejecutar

### 1. Instalar dependencias del frontend

```bash
npm install
```

### 2. Instalar dependencias del backend

```bash
cd backend
npm install
```

### 3. Crear archivo `.env`

Dentro de `backend`, copia `.env.example` y renómbralo a `.env`.

### 4. Inicializar base de datos

```bash
npm run seed
```

Esto crea la base de datos `backend/database.sqlite`, productos de prueba y el usuario administrador.

### 5. Iniciar backend

```bash
npm run dev
```

El backend se abre en:

```txt
http://localhost:3000
```

### 6. Iniciar frontend

En otra terminal, desde la carpeta principal del proyecto:

```bash
npm start
```

El frontend se abre en:

```txt
http://localhost:4200
```

## Usuario administrador de prueba

```txt
Correo: admin@manumanu.com
Contraseña: Admin12345
```

## Rutas principales del backend

### Registro

```txt
POST /api/auth/register
```

### Login

```txt
POST /api/auth/login
```

Al iniciar sesión correctamente, el backend devuelve un token JWT.

### Validar sesión JWT

```txt
GET /api/auth/me
Authorization: Bearer TOKEN
```

Esta ruta usa el middleware `authJwt.js`, que valida si el token existe, si es correcto y si no está expirado.

### Productos protegidos

```txt
GET /api/products
Authorization: Bearer TOKEN
```

### Crear producto solo como admin

```txt
POST /api/products
Authorization: Bearer TOKEN
```

## Qué se modificó en Angular

- `AuthService` ahora se conecta al backend.
- Se guarda el JWT en `localStorage` como `manu_jwt_token`.
- Se guarda la sesión como `manu_session`.
- El `authGuard` valida el token llamando a `/api/auth/me` antes de permitir entrar a `/tienda`.
- Se agregó `provideHttpClient()` en `app.config.ts`.
- Se agregó `proxy.conf.json` para conectar Angular con Express en desarrollo.

## Resumen técnico para exposición

El sistema utiliza un backend desarrollado con Node.js y Express. La autenticación funciona mediante JWT: cuando el usuario inicia sesión, el servidor verifica sus credenciales en la base de datos SQLite, genera un token firmado y lo envía al frontend. Angular guarda ese token y lo utiliza para validar el acceso a rutas protegidas. Si el token no existe, está vencido o es incorrecto, el usuario es redirigido al login.
