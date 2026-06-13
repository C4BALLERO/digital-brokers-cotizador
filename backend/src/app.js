const express = require('express');
const cors = require('cors');
const path = require('path');
const config = require('./config/config');
const excelRoutes = require('./routes/excel.routes');

const app = express();

app.use(cors({ origin: config.allowedOrigins }));
app.use(express.json());

// Servir frontend estático
app.use(express.static(path.join(__dirname, '../../frontend/public')));
app.use('/src', express.static(path.join(__dirname, '../../frontend/src')));

// Rutas de la API
app.use('/api/excel', excelRoutes);

// Fallback: enviar index.html para cualquier ruta no-API (SPA support)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../../frontend/public/index.html'));
});

// Manejador global de errores
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: err.message || 'Error interno del servidor.' });
});

app.listen(config.port, () => {
  console.log(`✅ Servidor corriendo en http://localhost:${config.port}`);
});

module.exports = app;
