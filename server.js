require('dotenv').config();
const express = require('express');
const app = express();
app.use(express.json());
app.use((req, res, next) => { res.charset = 'utf-8'; next(); });
app.get('/', (req, res) => res.send('hola — proyecto-primaria vivo ñandú ✓'));
app.listen(process.env.PORT || 3000, () => console.log('http://localhost:3000'));
