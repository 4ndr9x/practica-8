const mongoose = require('mongoose')

const conectarDB = async () => {

    try {
        mongoose.connect(process.env.MONGODB_URI)
        console.log("Conexion con MongoDB exitosa.")

    } catch (error) {
        console.error("La conexion con MongoDB a fallado.", error.message)
        process.exit(1)
    }
}

module.exports = {
    conectarDB
}