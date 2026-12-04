const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')

const usuarioSchema = new mongoose.Schema({
    nombre: {
        type: String,
        required: [true, "El nombre del usuario es obligatorio."],
        trim: true
    },
    email: {
        type: String,
        required: [true, "El email es obligatorio."],
        unique: true,
        lowercase: true,
        trim: true,
        match: [/^\S+@\S+\.\S+$/, "El email no es valido."]
    },
    password: {
        type: String,
        required: [true, "La contraseña es obligatoria."],
        minlength: [6, "La contraseña debe contener al menos 6 caracteres."],
        select: false
    }

}, {timestamps: true})

usuarioSchema.pre("save", async function () {

    if (!this.isModified("password")) {
        return
    }

    this.password = await bcrypt.hash(this.password, 10)
    
})

usuarioSchema.methods.compararPassword = function (passwordRecibida) {
    return bcrypt.compare(passwordRecibida, this.password)
}

usuarioSchema.methods.toJSON = function () {
    const {password, ...usuario } = this.toObject();
    return usuario;
};

const Usuario = mongoose.model('Usuario', usuarioSchema)
module.exports = Usuario