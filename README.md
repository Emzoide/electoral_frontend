# Electoral Frontend - Face Auth System

Panel de administración web para el sistema de autenticación facial biométrica.

## 🎯 Características

- ✅ Dashboard con estadísticas en tiempo real
- ✅ Gestión de usuarios (Admin, Supervisor, Operador)
- ✅ Historial de verificaciones con filtros avanzados
- ✅ Visualización de detalles PAD (Anti-Spoofing)
- ✅ Gestión de centros de votación
- ✅ Logs de auditoría
- ✅ Interfaz responsive y moderna

## 📋 Requisitos

- Node.js 18.x o superior
- npm o yarn
- Backend API corriendo (puerto 8000)

## 🚀 Instalación

```bash
# Clonar repositorio
git clone https://github.com/Emzoide/electoral-frontend.git
cd electoral-frontend

# Instalar dependencias
npm install

# Configurar API URL
# Editar src/services/api.ts si es necesario
# Por defecto: http://localhost:8000

# Iniciar en desarrollo
npm run dev
```

Acceder a: `http://localhost:3000`

## 🔧 Configuración

### API URL

Editar `src/services/api.ts`:

```typescript
const api = axios.create({
  baseURL: 'http://TU_SERVIDOR:8000',
  timeout: 30000,
});
```

## 📦 Build para Producción

```bash
npm run build
```

Los archivos estáticos se generarán en `dist/`.

## 🔄 Actualizar desde Git

```bash
git pull origin main
npm install
```

## 👥 Credenciales por Defecto

- Usuario: `admin`
- Contraseña: `admin123`

## 📄 Licencia

Proyecto de tesis - Uso académico
