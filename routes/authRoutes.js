const express = require('express')
const router = express.Router()
const { registro, login } = require('../controllers/authController.js')

router.post('auth/registro', registro)
router.post('auht/login', login)

module.exports = router

