# 🌸 Manu Manu — Proyecto Angular

Migración completa de `index.html` + `tienda.html` a **Angular 17** (Standalone Components).

---

## 📁 Estructura del proyecto

```
manu-manu/
├── src/
│   ├── index.html               ← HTML raíz (solo el <app-root>)
│   ├── main.ts                  ← Bootstrap de Angular
│   ├── styles.css               ← Estilos globales
│   └── app/
│       ├── app.component.ts     ← Componente raíz (solo RouterOutlet)
│       ├── app.config.ts        ← Configuración con provideRouter
│       ├── app.routes.ts        ← Rutas: /login y /tienda
│       ├── login/
│       │   ├── login.component.ts   ← Lógica del index.html original
│       │   ├── login.component.html
│       │   └── login.component.css
│       ├── tienda/
│       │   ├── tienda.component.ts  ← Lógica del tienda.html original
│       │   ├── tienda.component.html
│       │   └── tienda.component.css
│       └── shared/
│           ├── models/
│           │   ├── user.model.ts
│           │   └── product.model.ts
│           ├── services/
│           │   ├── auth.service.ts      ← Login, registro, sesión
│           │   ├── product.service.ts   ← Productos, slides, logo, categorías
│           │   └── toast.service.ts     ← Notificaciones
│           └── guards/
│               └── auth.guard.ts        ← Protege /tienda
├── package.json
├── angular.json
├── tsconfig.json
└── tsconfig.app.json
```

---

## ⚡ Instalación y ejecución

### Requisitos
- **Node.js** v18 o superior → https://nodejs.org
- **npm** v9 o superior (incluido con Node)

### Pasos

```bash
# 1. Entra a la carpeta del proyecto
cd manu-manu

# 2. Instala las dependencias (solo la primera vez)
npm install

# 3. Inicia el servidor de desarrollo
npm start
```

Abre el navegador en **http://localhost:4200**

---

## 🖼️ Assets (imágenes)

Copia tu carpeta `assets/` dentro de `src/assets/`.

Archivos necesarios:
```
src/assets/
├── tu-logo.png
├── inicio_pantlla1.jpg   (pantalla de bienvenida)
├── inicio_pantlla2.jpg
├── inicio_pantlla3.jpg
├── inicio_pantlla4.jpg
├── inicio_pantlla5.jpg
├── banner-dia-madre.jpg  (slides del carrusel)
├── flores-duo.jpg
├── combo-cumpleanos.jpg
└── ... (imágenes de productos)
```

> Si no tienes las imágenes, el proyecto usa imágenes placeholder automáticamente.

---

## 🔑 Usuarios por defecto

| Usuario | Contraseña | Rol   |
|---------|------------|-------|
| admin   | 12345      | Admin |
| usuario | 1234       | User  |

---

## 🛠️ Construcción para producción

```bash
npm run build:prod
```

Los archivos finales quedan en `dist/manu-manu/browser/`.

---

## 🗄️ Preparado para base de datos

Todos los datos pasan por servicios (`AuthService`, `ProductService`).
Para conectar una base de datos real (Firebase, Supabase, Node + PostgreSQL, etc.):

1. Instala el cliente HTTP de Angular: ya incluido en `@angular/common/http`
2. Reemplaza los métodos `localStorage` en los servicios por llamadas `HttpClient`
3. Agrega `provideHttpClient()` en `app.config.ts`

---

## 🧩 Funcionalidades migradas

✅ Pantalla de bienvenida (5 segundos) con carrusel animado  
✅ Carrusel Swiper en login y tienda  
✅ Login / Registro / Cambiar contraseña  
✅ Guardia de autenticación (redirige a login si no hay sesión)  
✅ Roles: admin vs usuario  
✅ Catálogo con categorías colapsables  
✅ Búsqueda de productos en tiempo real  
✅ Panel admin: agregar / editar / eliminar productos  
✅ Panel admin: gestión de slides del carrusel  
✅ Categorías dinámicas por temporada  
✅ Subida de logo personalizado  
✅ Sidebar con toggle  
✅ Menú mobile  
✅ Botón flotante WhatsApp  
✅ Botón flotante agregar producto (solo admin)  
✅ Todo el estado en localStorage (listo para migrar a BD)
