const express = require('express')
const router = express.Router()
const { registro, login } = require('../controllers/authController')

// Rutas publicas (Aqui son todas)
router.post('auth/registro', registro)
router.post('auth/login', login)

module.exports = router