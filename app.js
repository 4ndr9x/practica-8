require('dotenv').config()

// Importaciones
const express = require('express')
const app = express()
const {conectarDB} = require('./config/db')

// ============================================================
// PRÁCTICA 8
// ============================================================

// Implementaciones de las rutas
app.use(express.json())
app.use('/productos', require('./routes/productoRoutes'))
app.use('/auth', require('./routes/authRoutes'))

// Controlamos el error al no encontrar la ruta
app.use((req, res) => {
    res.status(404).json({mensaje: "La ruta que intentaste utilizar no existe."})
})

// Orquestamos la conexion a la base de datos
conectarDB().then(() => {

    app.listen(3000, () => {
        console.log('Servidor corriendo en http://localhost:3000')
    })
    
})
