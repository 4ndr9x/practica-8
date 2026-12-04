const jwt = require('jsonwebtoken')
const Usuario = require('../models/Usuario')

// Funcion auxiliar para general el JWT
const generarToken = (id) => {
    return jwt.sign({id}, process.env.JWT_SECRET, { // Obtenemos la clave para firmar y la expiracion del .env
        expiresIn: process.env.JWT_EXPIRES_IN || '1hr'
    })
}

// POST /auth/registro - Crear nuevo usuario
const registro = async (req, res) => {
    const {nombre, email, password} = req.body ?? {}

    try { // Aqui no hacemos validaciones manuales, dejamos que la BD se encargue de tirar los errores.
        const usuarioCreado = await Usuario.create({nombre, email, password})

        res.status(201).json({ // Si todo estaba en orden, se crea el usuario.
            mensaje: "Usuario registrado correctamente",
            usuario: {usuarioCreado}
        })

    } catch (error) { // Si sucede cualquier cosa, retornamos el codigo de error correspondiente.
        
        if (error.code === 11000) {
            return res.status(409).json({mensaje: 'EL email ya esta registrado.'})
        }

        if (error.name === 'ValidationError') {
            const detallesErrores = Object.values(error.errors).map(e => e.message)
            return res.status(400).json({mensaje: "Existen algunos errores en tu peticion.", errores: detallesErrores})
        }

        res.status(500).json({mensaje: "Error al intentar registrar el usuario."})
    }
}

// POST /auth/login - Inicio de sesion
const login = async (req, res) => {
    const {email, password} = req.body ?? {}

    if (!email || !password) {
        return res.status(400).json({mensaje: "Existen algunos errores en tu peticion.", errores: "Los campos email y password son obligatorios."})
    }

    try { // Si todo va bien, orquestamos la busqueda del usuario
        
        const usuario = await Usuario.findOne({email: email.toLowerCase()}).select("+password")

        if (!usuario || !(await usuario.compararPassword(password))) { // Si las credenciales no apuntan a nadie, controlamos el error.
            return res.status(401).json({mensaje: "Credenciales invalidas."})
        }

        res.json({ // En caso de que si, retornamos todo menos password.
            mensaje: "Sesion iniciada correctamente.",
            usuario: {id: usuario._id, nombre: usuario.nombre, email: usuario.email},
            token: generarToken(usuario._id)
        })

    } catch (error) {
        res.status(500).json({mensaje: "Error al iniciar sesion."})
    }
}

module.exports = { // Exportamos los metodos para poder utilizarlos
    registro,
    login
}