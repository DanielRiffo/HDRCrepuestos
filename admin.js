// ==========================================
// ADMIN.JS - Panel de Administración (con API)
// ==========================================

// ==========================================
// VARIABLES
// ==========================================
var productosData = [];
var editandoId = null;

// ==========================================
// FUNCIONES DE AUTENTICACIÓN
// ==========================================
function login(event) {
    event.preventDefault();
    var user = document.getElementById('login-user').value;
    var pass = document.getElementById('login-pass').value;

    if (user === 'admin' && pass === 'admin123') {
        document.getElementById('login-screen').style.display = 'none';
        document.getElementById('admin-panel').style.display = 'flex';
        cargarDashboard();
        cargarTablaProductos();
        cargarTablaPedidos();
    } else {
        alert('❌ Usuario o contraseña incorrectos');
    }
}

function logout() {
    if (confirm('¿Seguro que quieres cerrar sesión?')) {
        document.getElementById('admin-panel').style.display = 'none';
        document.getElementById('login-screen').style.display = 'flex';
        document.getElementById('login-pass').value = '';
    }
}

// ==========================================
// FUNCIONES PARA CARGAR DATOS DESDE LA API
// ==========================================
async function cargarProductosDesdeAPI() {
    try {
        productosData = await obtenerProductos();
        return productosData;
    } catch (error) {
        console.error('Error al cargar productos:', error);
        return [];
    }
}

// ==========================================
// FUNCIONES DE DASHBOARD
// ==========================================
async function cargarDashboard() {
    var productos = await cargarProductosDesdeAPI();
    
    var totalProductos = productos.length;
    var totalStock = 0;
    var totalVentas = 0;

    productos.forEach(function(p) {
        totalStock += p.stock || 0;
    });

    // Pedidos simulados (luego vendrán de la API)
    var pedidos = [
        { total: 108500, estado: 'Completado' },
        { total: 214900, estado: 'En Proceso' },
        { total: 304000, estado: 'Completado' }
    ];

    pedidos.forEach(function(p) {
        if (p.estado === 'Completado') {
            totalVentas += p.total;
        }
    });

    document.getElementById('stat-productos').textContent = totalProductos;
    document.getElementById('stat-pedidos').textContent = pedidos.length;
    document.getElementById('stat-stock').textContent = totalStock;
    document.getElementById('stat-ventas').textContent = '$' + totalVentas.toLocaleString('es-CL');
}

// ==========================================
// FUNCIONES DE TABLA DE PRODUCTOS
// ==========================================
async function cargarTablaProductos() {
    var productos = await cargarProductosDesdeAPI();
    var tbody = document.getElementById('tabla-productos-body');
    tbody.innerHTML = '';

    if (productos.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7" style="text-align: center; padding: 30px; color: #999;">
                    📭 No hay productos registrados
                </td>
            </tr>
        `;
        return;
    }

    productos.forEach(function(p) {
        var tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${p.id}</td>
            <td style="font-size: 28px;">${p.emoji || '🔧'}</td>
            <td><strong>${p.nombre}</strong></td>
            <td>$${Number(p.precio).toLocaleString('es-CL')}</td>
            <td>${p.categoria}</td>
            <td>${p.stock || 0}</td>
            <td>
                <button class="btn-editar" onclick="abrirEditar(${p.id})">✏️ Editar</button>
                <button class="btn-eliminar" onclick="eliminarProducto(${p.id})">🗑️ Eliminar</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// ==========================================
// FUNCIONES PARA AGREGAR PRODUCTO (API)
// ==========================================
async function agregarProducto(event) {
    event.preventDefault();

    var nuevoProducto = {
        nombre: document.getElementById('form-nombre').value,
        precio: parseFloat(document.getElementById('form-precio').value),
        precio_original: null,
        compatibilidad: "Hyundai Grand i10 " + document.getElementById('form-anio').value,
        emoji: document.getElementById('form-emoji').value || '🔧',
        descripcion: document.getElementById('form-descripcion').value,
        categoria: document.getElementById('form-categoria').value,
        codigo: document.getElementById('form-codigo').value || 'XX-2025-00',
        stock: parseInt(document.getElementById('form-stock').value),
        vendedor: "HDRCrepuestos",
        garantia: document.getElementById('form-garantia').value || '6 meses',
        anio: document.getElementById('form-anio').value
    };

    try {
        // Enviar a la API
        const respuesta = await fetch('http://localhost:3000/api/productos', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(nuevoProducto)
        });

        if (!respuesta.ok) {
            throw new Error('Error al crear producto');
        }

        const productoCreado = await respuesta.json();
        
        document.getElementById('form-agregar-producto').reset();
        document.getElementById('form-emoji').value = '🔧';
        document.getElementById('form-anio').value = '2017-2020';
        
        alert('✅ Producto agregado con éxito');
        
        // Recargar datos
        await cargarDashboard();
        await cargarTablaProductos();
        cambiarTab('productos');
    } catch (error) {
        console.error('❌ Error:', error);
        alert('❌ Error al agregar producto: ' + error.message);
    }
}

// ==========================================
// FUNCIONES PARA EDITAR PRODUCTO (API)
// ==========================================
async function abrirEditar(id) {
    try {
        const producto = await obtenerProductoPorId(id);
        
        if (!producto) {
            alert('Producto no encontrado');
            return;
        }

        editandoId = id;
        document.getElementById('edit-id').value = id;
        document.getElementById('edit-nombre').value = producto.nombre;
        document.getElementById('edit-precio').value = producto.precio;
        document.getElementById('edit-categoria').value = producto.categoria;
        document.getElementById('edit-stock').value = producto.stock || 0;
        document.getElementById('edit-emoji').value = producto.emoji || '🔧';
        document.getElementById('edit-codigo').value = producto.codigo || '';
        document.getElementById('edit-descripcion').value = producto.descripcion || '';
        document.getElementById('edit-garantia').value = producto.garantia || '6 meses';
        document.getElementById('edit-anio').value = producto.anio || '2017-2020';

        document.getElementById('modal-editar').classList.add('mostrar');
    } catch (error) {
        console.error('❌ Error:', error);
        alert('Error al cargar el producto para editar');
    }
}

function cerrarEditar() {
    document.getElementById('modal-editar').classList.remove('mostrar');
    editandoId = null;
}

async function actualizarProducto(event) {
    event.preventDefault();

    var id = parseInt(document.getElementById('edit-id').value);
    
    var productoActualizado = {
        nombre: document.getElementById('edit-nombre').value,
        precio: parseFloat(document.getElementById('edit-precio').value),
        precio_original: null,
        compatibilidad: "Hyundai Grand i10 " + document.getElementById('edit-anio').value,
        emoji: document.getElementById('edit-emoji').value || '🔧',
        descripcion: document.getElementById('edit-descripcion').value,
        categoria: document.getElementById('edit-categoria').value,
        codigo: document.getElementById('edit-codigo').value || 'XX-2025-00',
        stock: parseInt(document.getElementById('edit-stock').value),
        vendedor: "HDRCrepuestos",
        garantia: document.getElementById('edit-garantia').value || '6 meses',
        anio: document.getElementById('edit-anio').value
    };

    try {
        const respuesta = await fetch(`http://localhost:3000/api/productos/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(productoActualizado)
        });

        if (!respuesta.ok) {
            throw new Error('Error al actualizar producto');
        }

        alert('✅ Producto actualizado con éxito');
        cerrarEditar();
        await cargarDashboard();
        await cargarTablaProductos();
    } catch (error) {
        console.error('❌ Error:', error);
        alert('❌ Error al actualizar producto: ' + error.message);
    }
}

// ==========================================
// FUNCIONES PARA ELIMINAR PRODUCTO (API)
// ==========================================
async function eliminarProducto(id) {
    try {
        const producto = await obtenerProductoPorId(id);
        
        if (!producto) {
            alert('Producto no encontrado');
            return;
        }

        if (!confirm('¿Estás seguro de eliminar "' + producto.nombre + '"?')) {
            return;
        }

        const respuesta = await fetch(`http://localhost:3000/api/productos/${id}`, {
            method: 'DELETE'
        });

        if (!respuesta.ok) {
            throw new Error('Error al eliminar producto');
        }

        alert('🗑️ Producto eliminado');
        await cargarDashboard();
        await cargarTablaProductos();
    } catch (error) {
        console.error('❌ Error:', error);
        alert('❌ Error al eliminar producto: ' + error.message);
    }
}

// ==========================================
// FUNCIONES PARA TABLA DE PEDIDOS
// ==========================================
function cargarTablaPedidos() {
    var tbody = document.getElementById('tabla-pedidos-body');
    
    // Pedidos de ejemplo (más adelante vendrán de la API)
    var pedidos = [
        {
            id: 1001,
            fecha: "2026-07-20",
            cliente: "Juan Pérez",
            productos: [
                { nombre: "Pastillas de Freno Delanteras", cantidad: 2, precio: 45000 },
                { nombre: "Filtro de Aire Motor", cantidad: 1, precio: 18500 }
            ],
            total: 108500,
            estado: "Completado"
        },
        {
            id: 1002,
            fecha: "2026-07-22",
            cliente: "María González",
            productos: [
                { nombre: "Amortiguador Trasero", cantidad: 1, precio: 89900 },
                { nombre: "Faros Delanteros (Par)", cantidad: 1, precio: 125000 }
            ],
            total: 214900,
            estado: "En Proceso"
        }
    ];

    tbody.innerHTML = '';

    if (pedidos.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" style="text-align: center; padding: 30px; color: #999;">
                    📭 No hay pedidos registrados
                </td>
            </tr>
        `;
        return;
    }

    pedidos.forEach(function(p) {
        var productosTexto = p.productos.map(function(item) {
            return item.nombre + ' x' + item.cantidad;
        }).join(', ');

        var estadoColor = '';
        if (p.estado === 'Completado') {
            estadoColor = '#2e7d32';
        } else if (p.estado === 'En Proceso') {
            estadoColor = '#ed6c02';
        } else {
            estadoColor = '#d32f2f';
        }

        var tr = document.createElement('tr');
        tr.innerHTML = `
            <td><strong>#${p.id}</strong></td>
            <td>${p.fecha}</td>
            <td>${p.cliente}</td>
            <td style="font-size: 13px;">${productosTexto}</td>
            <td>$${p.total.toLocaleString('es-CL')}</td>
            <td><span style="background: ${estadoColor}; color: white; padding: 3px 12px; border-radius: 20px; font-size: 12px; font-weight: 600;">${p.estado}</span></td>
        `;
        tbody.appendChild(tr);
    });
}

// ==========================================
// FUNCIONES DE NAVEGACIÓN
// ==========================================
function cambiarTab(tabName) {
    var tabs = document.querySelectorAll('.tab-content');
    tabs.forEach(function(tab) {
        tab.classList.remove('active');
    });

    var tabActiva = document.getElementById('tab-' + tabName);
    if (tabActiva) {
        tabActiva.classList.add('active');
    }

    var navBtns = document.querySelectorAll('.nav-btn');
    navBtns.forEach(function(btn) {
        btn.classList.remove('active');
        if (btn.dataset.tab === tabName) {
            btn.classList.add('active');
        }
    });
}

// ==========================================
// INICIALIZAR TODO AL CARGAR
// ==========================================
document.addEventListener('DOMContentLoaded', function() {
    // 1. Configurar login
    document.getElementById('login-form').addEventListener('submit', login);
    document.getElementById('btn-logout').addEventListener('click', logout);

    // 2. Configurar navegación
    var navBtns = document.querySelectorAll('.nav-btn');
    navBtns.forEach(function(btn) {
        btn.addEventListener('click', function() {
            cambiarTab(this.dataset.tab);
        });
    });

    // 3. Configurar "Ir a Agregar" desde productos
    document.getElementById('btn-ir-agregar').addEventListener('click', function() {
        cambiarTab('agregar');
    });

    // 4. Configurar formulario de agregar
    document.getElementById('form-agregar-producto').addEventListener('submit', agregarProducto);

    // 5. Configurar modal de edición
    document.getElementById('form-editar-producto').addEventListener('submit', actualizarProducto);
    document.querySelector('.modal-edit-cerrar').addEventListener('click', cerrarEditar);
    document.getElementById('modal-editar').addEventListener('click', function(event) {
        if (event.target === this) {
            cerrarEditar();
        }
    });

    document.addEventListener('keydown', function(event) {
        if (event.key === 'Escape') {
            cerrarEditar();
        }
    });

    console.log('👑 Panel de Administración HDRCrepuestos cargado');
    console.log('🔗 Conectado al backend en http://localhost:3000');
});