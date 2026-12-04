const Producto = require('../models/Producto')
const mongoose = require('mongoose')

// El metodo que estabamos usando en la Practica 7 para validar el formato
// de la ID, lo pasamos para aca.

const idValido = (id, res) => {
    
    if (!mongoose.isObjectIdOrHexString(id)) { // Validamos que la ID sea de un formato valido.

        res.status(400).json({ mensaje: 'El ID del producto es invalido.' })
        return false // Si no lo es, retornamos false
    }

    return true // Si no, retornamos true
}

const manejarError = (error, res, mensaje) => { // Metodo auxiliar para normalizar y controlar los errores.

    const detallesErrores = [];
    if (error instanceof mongoose.Error.ValidationError) { // Mostramos en caso de que suceda algun error en la DB, que errores ocurrieron
        
        detallesErrores.push(...Object.values(error.errors).map(e => e.message))

    } else if (error instanceof mongoose.Error.CastError) { // Este es en caso de que suceda algun error con el ID al buscar en la DB
    
        detallesErrores.push(error.message)
                
    }

    if (detallesErrores.length > 0) { // Metodo disparador del codigo HTTP 400 para hacerlo una sola vez con todos los detalles
        return res.status(400).json({mensaje, detallesErrores});
    }

    
    console.error(error) // En caso de que suceda un error interno, printea al servidor y muestra un mensaje controlado
    res.status(500).json({mensaje})
}

// GET - Listar todos los productos (Ruta publica)
const obtenerProductos = async (req, res) => {
    try {

        const productos = await Producto.find().sort({creadoEn: -1}); // Ordenamos los productos buscados de manera descendente (En base al campo de la fecha)
        res.json(productos);

    } catch (error) { // Si sucede cualquier cosa, le enviamos todo para que el metodo resuelva.
        manejarError(error, res, "Error consultado los productos.")
    }
}

// GET - Obtener un producto por id (Ruta publica)
const obtenerProducto = async (req, res) => {

    const id = req.params.id; 

    const validacionId = idValido(id, res) // La validacion del ID se la delegamos al metodo hecho para eso.

    if (!validacionId) {
        return;
    }

    try {
        
        const producto = await Producto.findById(id);

        if (!producto) { // Verificamos que el producto si se haya encontrado
            return res.status(404).json({ mensaje: 'Producto no encontrado.' })
        }

        res.json(producto); // Lo devolvemos

    } catch (error) {

        manejarError(error, res, 'Ha ocurrido un problema en el servidor.')
    }
}

// POST /productos - Crear nuevo producto (Ruta privada | Requiere token)
const crearProducto = async (req, res) => {
    
    const {nombre, descripcion, precio} = req.body ?? {};

    const detallesErrores = []; // Arreglo en donde se guardaran los errores que sucedan en la validacion de los datos
    const precioFaltante = precio === undefined || precio === null || precio === ''; // Filtros dento de una variable para no escribir lo mismo varias veces

    if (!nombre || !descripcion || precioFaltante) {

        detallesErrores.push("Todos los campos son obligatorios.")
    }

    if (detallesErrores.length > 0) { // Condicional disparadora del codigo HTTP 400 para hacerlo una sola vez con todos los detalles
        return res.status(400).json({mensaje: "Existen algunos errores en tu peticion.", detallesErrores});
    }   

    // Creamos el objeto con todos sus campos.
    const productoNuevo = {nombre, descripcion, precio};

    try {
        // Mandamos a mongoose a crear un documento con el objeto que habiamos creado
        const productoCreado = await Producto.create(productoNuevo);
        res.status(201).json(productoCreado);

    } catch (error) {
        manejarError(error, res, "Error al intentar crear un producto.")
    }
}

// PUT /productos/:id - Actualizar producto (Ruta privada | Requiere token)
const actualizarProducto = async(req, res) => {
    const id = req.params.id; // La validacion la se la delegamos al middleware

    const validacionId = idValido(id, res)

    if (!validacionId) { // Validamos el formato del ID
        return;
    }
    
    const {nombre, descripcion, precio} = req.body ?? {};
    const detallesErrores = []; // Arreglo en donde se guardaran los errores que sucedan en la validacion de los datos
    const precioFaltante = precio === undefined || precio === null || precio === ''; // Filtros dento de una variable para no escribir lo mismo varias veces

    if (!nombre || !descripcion || precioFaltante) {

        detallesErrores.push("Todos los campos son obligatorios.")
    }

    if (detallesErrores.length > 0) { // Metodo disparador del codigo HTTP 400 para hacerlo una sola vez con todos los detalles
        return res.status(400).json({mensaje: "Existen algunos errores en tu peticion.", detallesErrores});
    }

    try {

        const producto = await Producto.findByIdAndUpdate( // Usamos el metodo para hacer Update de una vez
            id, 
            {nombre, descripcion, precio}, 
            {returnDocument: 'after', runValidators: true});

        if (!producto) { // Al especificar el returnDocument en after, debe de devolvernos el documento que actualizamos. Y con el validamos
            return res.status(404).json({ mensaje: 'El producto que has intentado modificar no existe.' })
        }

        res.status(200).json(producto);

    } catch (error) {
        manejarError(error, res, "Error al intentar actualizar un producto.")
    }
}

// DELETE /productos/:id - Eliminar producto (Ruta privada | Requiere token)
const eliminarProducto = async(req, res) => {

    const id = req.params.id; // La validacion la se la delegamos al middleware

    const validacionId = idValido(id, res)

    if (!validacionId) { // Validamos el formato del ID
        return;
    }

    try {

        const productoEliminado = await Producto.findByIdAndDelete(id); // Pasamos el ID ya validado al metodo

        if (!productoEliminado) { // Nos retorna el producto eliminado y ese mismo lo usamos para validar si se realizo la operacion
            return res.status(404).json({ mensaje: 'El producto que has intentado eliminar no existe.' })
        }

        res.status(200).json({mensaje: "El producto ha sido eliminado correctamente.", producto: productoEliminado}); // Mensaje de respuesta con el producto

    } catch (error) {
        manejarError(error, res, "Error al intentar eliminar un producto.")
    }
}

module.exports = { // Exportamos los metodos para poder realizar el CRUD
    obtenerProducto,
    obtenerProductos,
    crearProducto,
    actualizarProducto,
    eliminarProducto
}