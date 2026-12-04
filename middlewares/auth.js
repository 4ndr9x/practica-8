const jwt = require('jsonwebtoken')

const verificarToken = async (req, res, next) => {

    const authHeader = req.header('Authorization'); // Buscamos dentro de la cabecera de la peticion, el token completo

    // Valida que exista y que empiece con 'Bearer '
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
        mensaje: 'Acceso denegado. Ingresa un token valido.'
        });
    }

    // Lo cortamos para solo extraer el payload (Lo que realmente se verifica)
    const token = authHeader.split(' ')[1];

    try {
        
        // Comprueba que el token sea valido y no este expirado, comparandolo contra
        // la clave secreta en el .env
        const payload = jwt.verify(token, process.env.JWT_SECRET);

        // Guarda esos datos dentro de request para que tu controlador los pueda usar mas adelante.
        req.usuario = payload;

        // Si no fallo nada, dejamos que express siga su curso.
        next();

    } catch (error) {
        // Si por cualquier circunstancia el .verify falla, manejamos de manera
        // controlada la respuesta a la peticion.
        return res.status(401).json({
        mensaje: 'Token no valido o expirado.'
        });
    }
}

module.exports = {
    verificarToken
}