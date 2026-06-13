# Digital Brokers SRL — Cotizador Automotor

Aplicación web para generar comparativos de seguros automotores por regional, compañía y tipo de vehículo.

## Características

- Comparación por compañías o por productos de una misma aseguradora
- Carga de datos desde archivos Excel
- Exportación a PDF e imagen (completa o solo datos financieros)
- Modo oscuro / pantalla completa
- Filtros dinámicos de aseguradoras y productos
- Datos de demostración incluidos para pruebas rápidas

## Tecnologías

| Capa | Tecnología |
|------|-----------|
| Frontend | HTML5, CSS3, JavaScript ES Modules |
| Backend | Node.js + Express |
| Parsing Excel | xlsx (SheetJS) |
| Export PDF | html2pdf.js |
| Export imagen | html2canvas |

## Estructura del proyecto

```
/proyecto
├── frontend/
│   ├── public/
│   │   └── index.html          # Punto de entrada HTML
│   └── src/
│       ├── data/               # Datos estáticos (orden de coberturas, demo)
│       ├── components/         # Constructores de UI (tablas, filtros, resumen)
│       ├── pages/              # Controlador principal de la página
│       ├── services/           # Excel upload, exportación, localStorage
│       ├── styles/             # CSS modular (main, dark-mode, export)
│       └── utils/              # Formatters y normalizer de texto
│
├── backend/
│   └── src/
│       ├── app.js              # Servidor Express
│       ├── config/             # Configuración (puerto, tamaño de archivos)
│       ├── controllers/        # Handlers de rutas
│       ├── middleware/         # Multer (upload de archivos)
│       ├── routes/             # Definición de rutas API
│       └── services/           # Lógica de negocio (parsing Excel)
│
├── docs/
│   └── estructura-excel.md     # Guía del formato del archivo Excel
├── .gitignore
└── README.md
```

## Instalación y ejecución

### Requisitos previos

- [Node.js](https://nodejs.org/) v18 o superior

### 1. Clonar el repositorio

```bash
git clone https://github.com/TU_USUARIO/digital-brokers-cotizador.git
cd digital-brokers-cotizador
```

### 2. Instalar dependencias del backend

```bash
cd backend
npm install
```

### 3. Ejecutar el servidor

```bash
# Modo producción
npm start

# Modo desarrollo (hot reload)
npm run dev
```

La aplicación quedará disponible en: **http://localhost:3000**

> El backend sirve automáticamente el frontend estático — no se necesita servidor separado.

## API endpoints

| Método | Ruta | Descripción |
|--------|------|-------------|
| `POST` | `/api/excel/upload` | Sube y parsea un archivo Excel |

## Formato del Excel

Ver [docs/estructura-excel.md](./docs/estructura-excel.md) para la guía completa del formato requerido.

## Comandos Git para publicar en GitHub

```bash
# 1. Inicializar repositorio local
git init
git add .
git commit -m "feat: primer commit - cotizador automotor Digital Brokers"

# 2. Crear repositorio en GitHub (requiere GitHub CLI)
gh repo create digital-brokers-cotizador --public --source=. --remote=origin --push

# — ó manualmente —
# git remote add origin https://github.com/TU_USUARIO/digital-brokers-cotizador.git
# git branch -M main
# git push -u origin main
```

## Licencia

Digital Brokers SRL © 2024. Todos los derechos reservados.
