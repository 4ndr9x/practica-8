const express = require('express')
const { verificarToken } = require('../middlewares/auth')
const router = express.Router()
const { 
    obtenerProducto,
    obtenerProductos, 
    crearProducto, 
    actualizarProducto,
    eliminarProducto
} = require('../controllers/productoController')

// Rutas publicas
router.get("/productos", obtenerProductos)
router.get("/productos/:id", obtenerProducto)

// Rutas privadas
router.post("/productos", verificarToken, crearProducto)
router.put("/productos/:id", verificarToken, actualizarProducto)
router.delete("/productos/:id", verificarToken, eliminarProducto)

module.exports = router