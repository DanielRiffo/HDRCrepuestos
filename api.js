// ==========================================
// API.JS - Conexión con el backend
// ==========================================

// URL del backend (servidor Node.js)
const API_URL = 'http://localhost:3000/api';

// ==========================================
// FUNCIÓN PARA OBTENER PRODUCTOS
// ==========================================
async function obtenerProductos() {
    try {
        const respuesta = await fetch(`${API_URL}/productos`);
        if (!respuesta.ok) {
            throw new Error('Error al obtener productos');
        }
        const productos = await respuesta.json();
        return productos;
    } catch (error) {
        console.error('❌ Error:', error);
        return [];
    }
}

// ==========================================
// FUNCIÓN PARA OBTENER UN PRODUCTO POR ID
// ==========================================
async function obtenerProductoPorId(id) {
    try {
        const respuesta = await fetch(`${API_URL}/productos/${id}`);
        if (!respuesta.ok) {
            throw new Error('Producto no encontrado');
        }
        const producto = await respuesta.json();
        return producto;
    } catch (error) {
        console.error('❌ Error:', error);
        return null;
    }
}

// ==========================================
// FUNCIÓN PARA CREAR UN PRODUCTO (Admin)
// ==========================================
async function crearProducto(producto) {
    try {
        const respuesta = await fetch(`${API_URL}/productos`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(producto)
        });
        if (!respuesta.ok) {
            throw new Error('Error al crear producto');
        }
        const nuevoProducto = await respuesta.json();
        return nuevoProducto;
    } catch (error) {
        console.error('❌ Error:', error);
        return null;
    }
}

// ==========================================
// FUNCIÓN PARA ACTUALIZAR UN PRODUCTO (Admin)
// ==========================================
async function actualizarProducto(id, producto) {
    try {
        const respuesta = await fetch(`${API_URL}/productos/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(producto)
        });
        if (!respuesta.ok) {
            throw new Error('Error al actualizar producto');
        }
        const productoActualizado = await respuesta.json();
        return productoActualizado;
    } catch (error) {
        console.error('❌ Error:', error);
        return null;
    }
}

// ==========================================
// FUNCIÓN PARA ELIMINAR UN PRODUCTO (Admin)
// ==========================================
async function eliminarProducto(id) {
    try {
        const respuesta = await fetch(`${API_URL}/productos/${id}`, {
            method: 'DELETE'
        });
        if (!respuesta.ok) {
            throw new Error('Error al eliminar producto');
        }
        const resultado = await respuesta.json();
        return resultado;
    } catch (error) {
        console.error('❌ Error:', error);
        return null;
    }
}

// ==========================================
// EXPORTAR FUNCIONES (para usar en otros archivos)
// ==========================================
// Si usas en el HTML directamente con <script>, no necesitas exportar
// Solo asegúrate de incluir este archivo antes que los demás