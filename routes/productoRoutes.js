const express = require('express')
const { verificarToken } = require('../middlewares/auth')
const router = express.Router()
const { 
    obtenerProducto,
    obtenerProductos, 
    crearProducto, 
    actualizarProducto,
    eliminarProducto
} = require('../controllers/productoController') // Exportamos todos los metodos que implementamos en el controlador.

// Rutas publicas
router.get("/", obtenerProductos) // Y los pasamos como parametro.
router.get("/:id", obtenerProducto)

// Rutas privadas
router.post("/", verificarToken, crearProducto)
router.put("/:id", verificarToken, actualizarProducto)
router.delete("/:id", verificarToken, eliminarProducto)

module.exports = router