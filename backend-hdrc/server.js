// ==========================================
// SERVER.JS - Servidor HDRCrepuestos (con frontend)
// ==========================================

const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3000;

// Middlewares
app.use(cors());
app.use(express.json());

// ==========================================
// SERVIDOR DE ARCHIVOS ESTÁTICOS (FRONTEND)
// ==========================================
// Sirve todos los archivos HTML, CSS y JS desde la carpeta principal
// ¡IMPORTANTE! Cambia la ruta a donde está tu frontend
const FRONTEND_PATH = 'D:/HDRCREPUESTOS';  // <--- Cambia esto por tu ruta

app.use(express.static(FRONTEND_PATH));

// ==========================================
// CONEXIÓN A LA BASE DE DATOS
// ==========================================
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'hdrcrepuestos'
});

db.connect((err) => {
    if (err) {
        console.error('❌ Error conectando a MySQL:', err);
        return;
    }
    console.log('✅ Conectado a MySQL');
});

// ==========================================
// RUTA PRINCIPAL - SIRVE index.html
// ==========================================
app.get('/', (req, res) => {
    res.sendFile(path.join(FRONTEND_PATH, 'index.html'));
});

// ==========================================
// RUTA PARA ADMIN - SIRVE admin.html
// ==========================================
app.get('/admin', (req, res) => {
    res.sendFile(path.join(FRONTEND_PATH, 'admin.html'));
});

// ==========================================
// API: OBTENER TODOS LOS PRODUCTOS
// ==========================================
app.get('/api/productos', (req, res) => {
    db.query('SELECT * FROM productos', (err, resultados) => {
        if (err) {
            console.error('Error en la consulta:', err);
            res.status(500).json({ error: 'Error al obtener productos' });
            return;
        }
        res.json(resultados);
    });
});

// ==========================================
// API: OBTENER UN PRODUCTO POR ID
// ==========================================
app.get('/api/productos/:id', (req, res) => {
    const id = req.params.id;
    db.query('SELECT * FROM productos WHERE id = ?', [id], (err, resultados) => {
        if (err) {
            res.status(500).json({ error: 'Error al obtener producto' });
            return;
        }
        if (resultados.length === 0) {
            res.status(404).json({ error: 'Producto no encontrado' });
            return;
        }
        res.json(resultados[0]);
    });
});

// ==========================================
// API: CREAR UN PRODUCTO
// ==========================================
app.post('/api/productos', (req, res) => {
    const { nombre, precio, precio_original, compatibilidad, emoji, descripcion, categoria, codigo, stock, vendedor, garantia, anio } = req.body;
    
    db.query(
        `INSERT INTO productos 
        (nombre, precio, precio_original, compatibilidad, emoji, descripcion, categoria, codigo, stock, vendedor, garantia, anio) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [nombre, precio, precio_original || null, compatibilidad, emoji || '🔧', descripcion, categoria, codigo, stock, vendedor || 'HDRCrepuestos', garantia || '6 meses', anio],
        (err, result) => {
            if (err) {
                console.error('Error al crear producto:', err);
                res.status(500).json({ error: 'Error al crear producto' });
                return;
            }
            db.query('SELECT * FROM productos WHERE id = ?', [result.insertId], (err, resultados) => {
                if (err) {
                    res.status(500).json({ error: 'Error al obtener producto creado' });
                    return;
                }
                res.status(201).json(resultados[0]);
            });
        }
    );
});

// ==========================================
// API: ACTUALIZAR UN PRODUCTO
// ==========================================
app.put('/api/productos/:id', (req, res) => {
    const id = req.params.id;
    const { nombre, precio, precio_original, compatibilidad, emoji, descripcion, categoria, codigo, stock, vendedor, garantia, anio } = req.body;
    
    db.query(
        `UPDATE productos SET 
        nombre = ?, precio = ?, precio_original = ?, compatibilidad = ?, emoji = ?, 
        descripcion = ?, categoria = ?, codigo = ?, stock = ?, vendedor = ?, garantia = ?, anio = ?
        WHERE id = ?`,
        [nombre, precio, precio_original || null, compatibilidad, emoji || '🔧', descripcion, categoria, codigo, stock, vendedor || 'HDRCrepuestos', garantia || '6 meses', anio, id],
        (err, result) => {
            if (err) {
                console.error('Error al actualizar producto:', err);
                res.status(500).json({ error: 'Error al actualizar producto' });
                return;
            }
            if (result.affectedRows === 0) {
                res.status(404).json({ error: 'Producto no encontrado' });
                return;
            }
            db.query('SELECT * FROM productos WHERE id = ?', [id], (err, resultados) => {
                if (err) {
                    res.status(500).json({ error: 'Error al obtener producto actualizado' });
                    return;
                }
                res.json(resultados[0]);
            });
        }
    );
});

// ==========================================
// API: ELIMINAR UN PRODUCTO
// ==========================================
app.delete('/api/productos/:id', (req, res) => {
    const id = req.params.id;
    db.query('DELETE FROM productos WHERE id = ?', [id], (err, result) => {
        if (err) {
            console.error('Error al eliminar producto:', err);
            res.status(500).json({ error: 'Error al eliminar producto' });
            return;
        }
        if (result.affectedRows === 0) {
            res.status(404).json({ error: 'Producto no encontrado' });
            return;
        }
        res.json({ message: 'Producto eliminado correctamente' });
    });
});

// ==========================================
// INICIAR EL SERVIDOR
// ==========================================
app.listen(PORT, () => {
    console.log(`🚀 Servidor en: http://localhost:${PORT}`);
    console.log(`🏠 Página principal: http://localhost:${PORT}/`);
    console.log(`👑 Panel admin: http://localhost:${PORT}/admin`);
    console.log(`📦 API productos: http://localhost:${PORT}/api/productos`);
});