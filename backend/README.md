# 🚀 Lovvi Backend - API REST con PostgreSQL (Producción Oficial)

Este backend está diseñado con **Node.js, Express y PostgreSQL puro**, completamente desacoplado del frontend para que puedas correrlo en tu propio servidor VPS, Docker, AWS, Render, Railway, Supabase o computadora local.

---

## 📁 Estructura del Backend

```
backend/
├── db/
│   ├── index.js          # Pool de conexiones PostgreSQL (pg Pool) y ejecución de consultas
│   └── schema.sql        # Esquema oficial DDL (Tablas: users, swipes, matches, messages, visits, reports, blocks)
├── server.js             # API REST completa con autenticación JWT y CORS habilitado
├── package.json          # Dependencias (express, pg, dotenv)
├── .env.example          # Plantilla de variables de entorno
└── README.md             # Guía de instalación y despliegue
```

---

## ⚙️ Requisitos Previos

- **Node.js**: v18 o superior
- **PostgreSQL**: v14 o superior (instalado localmente o en un servicio en la nube como Supabase, Neon, AWS RDS, Docker, etc.)

---

## 🚀 Instalación y Puesta en Marcha

### 1. Clonar o copiar la carpeta `backend/` a tu servidor/computadora
```bash
cd backend
```

### 2. Instalar dependencias
```bash
npm install
```

### 3. Configurar las variables de entorno
Crea un archivo `.env` en la carpeta `backend/`:
```bash
cp .env.example .env
```
Edita `.env` con los datos de tu base de datos PostgreSQL:
```env
PORT=9000
HOST=0.0.0.0
JWT_SECRET=tu_clave_secreta_2026

# Conexión a PostgreSQL:
DATABASE_URL=postgresql://postgres:tu_password@localhost:5432/lovvi_db
```

### 4. Crear la Base de Datos en PostgreSQL
Si estás en una instancia nueva de PostgreSQL:
```sql
CREATE DATABASE lovvi_db;
```
*(Las tablas se crearán automáticamente al iniciar el servidor gracias a `backend/db/schema.sql`)*

### 5. Iniciar el Servidor REST
```bash
npm start
```
O en modo desarrollo:
```bash
npm run dev
```

El servidor quedará corriendo en:
```
http://0.0.0.0:9000
```

---

## 🌐 Conectar el Frontend a este Backend

El frontend de Lovvi se comunica con este backend a través de endpoints REST estándar con tokens Bearer.

1. Abre el frontend de Lovvi.
2. Ve a **Perfil > Ajustes > Servidor Backend** o define en el `.env` del cliente:
   ```env
   VITE_REMOTE_BACKEND="http://TU_IP_O_DOMINIO:9000"
   ```
3. El frontend enviará todas las peticiones (login, registro, swipes, matches, chat, boost, visitas) directamente a este servidor PostgreSQL.

---

## 📋 Endpoints REST Disponibles

| Método | Endpoint | Descripción | Auth |
| :--- | :--- | :--- | :---: |
| `GET` | `/api/health` | Estado del servidor y conexión a PostgreSQL | No |
| `POST` | `/api/auth/register` | Registro de usuario (hash SHA256 / JWT) | No |
| `POST` | `/api/auth/login` | Login con email y contraseña | No |
| `GET` | `/api/users/me` | Obtiene el perfil del usuario autenticado | Sí |
| `PUT` | `/api/users/me` | Actualiza datos del perfil | Sí |
| `GET` | `/api/discover` | Feed de candidatos reales en PostgreSQL | Sí |
| `POST` | `/api/swipes` | Registra swipe y calcula Match en BD | Sí |
| `POST` | `/api/features/rewind` | Deshace el último swipe | Sí |
| `GET` | `/api/matches` | Lista de matches y conversaciones reales | Sí |
| `GET` | `/api/messages/:matchId` | Historial de chat guardado en PostgreSQL | Sí |
| `POST` | `/api/messages/:matchId` | Envía mensaje al chat | Sí |
| `GET` | `/api/features/likes-you` | Usuarios que dieron like a tu perfil | Sí |
| `POST` | `/api/features/boost` | Activa 30 min de Boost | Sí |
| `POST` | `/api/features/visit` | Registra visita a un perfil | Sí |
| `POST` | `/api/features/report` | Reporta un perfil para moderación | Sí |
| `POST` | `/api/features/block` | Bloquea a un usuario | Sí |
| `GET` | `/api/admin/stats` | Estadísticas globales del sistema | Sí |
