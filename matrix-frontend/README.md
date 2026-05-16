# Matrix QR — Frontend Angular

Frontend para consumir los servicios de la API Go (login + factorización QR).

## Requisitos

- Node.js 20+
- Angular CLI 17+

## Instalación

```bash
# 1. Instalar Angular CLI globalmente (si no lo tienes)
npm install -g @angular/cli

# 2. Instalar dependencias del proyecto
npm install

# 3. Configurar la URL de la API Go
# Editar src/environments/environment.ts
# goApiUrl: 'http://localhost:8080'  ← cambiar si tu API corre en otro host

# 4. Levantar el servidor de desarrollo
ng serve

# La app estará en http://localhost:4200
```

## Build para producción

```bash
ng build --configuration production
# Los archivos estáticos quedan en dist/matrix-frontend/
```

## Variables de entorno

Editar `src/environments/environment.ts`:

```typescript
export const environment = {
  production: false,
  goApiUrl: 'http://localhost:8080',  // ← URL de tu API Go
};
```

## Credenciales por defecto

- Usuario: `admin`
- Contraseña: `1234`

(Definidas en la API Go en `handleLogin`)

## CORS

Si el browser bloquea las peticiones por CORS, agrega este middleware en tu API Go
antes de registrar las rutas:

```go
import "github.com/gofiber/fiber/v2/middleware/cors"

app.Use(cors.New(cors.Config{
    AllowOrigins: "http://localhost:4200",
    AllowHeaders: "Origin, Content-Type, Authorization",
}))
```

Y en Docker Compose agrega la dependencia:
```bash
cd go-api
go get github.com/gofiber/fiber/v2/middleware/cors
go mod tidy
```

## Estructura del proyecto

```
src/
├── app/
│   ├── services/
│   │   ├── auth.service.ts      ← llama a POST /login
│   │   └── matrix.service.ts    ← llama a POST /qr
│   ├── guards/
│   │   └── auth.guard.ts        ← protege /dashboard
│   ├── pages/
│   │   ├── login/               ← pantalla de login
│   │   └── dashboard/           ← editor de matriz + resultados
│   ├── app.config.ts            ← rutas y providers
│   └── app.component.ts         ← raíz
├── environments/
│   └── environment.ts           ← URL de la API
└── styles.scss                  ← estilos globales
```
