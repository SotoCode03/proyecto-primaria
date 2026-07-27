require('dotenv').config();

const path = require('node:path');
const express = require('express');

const app = express();
const PUBLICO = path.join(__dirname, 'public');

app.use(express.json());
app.use((req, res, next) => {
  res.charset = 'utf-8';
  next();
});

// Formulario de contacto: se monta antes del estático porque es una API.
app.use('/api', require('./routes/contacto'));

// Sitio estático: las cinco páginas, los estilos, el material y los partials.
app.use(express.static(PUBLICO));

// Página no encontrada: se regresa al inicio del sitio.
app.use((req, res) => {
  res.status(404).sendFile(path.join(PUBLICO, 'index.html'));
});

const PUERTO = process.env.PORT || 3001;
app.listen(PUERTO, () => console.log(`Prisma en http://localhost:${PUERTO}`));
