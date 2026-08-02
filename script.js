// ==========================================
// SCRIPT.JS - HDRCrepuestos (con conexión a backend)
// ==========================================

// ==========================================
// VARIABLES GLOBALES
// ==========================================
var repuestosData = [];
var carrito = [];
var repuestoActualId = null;

// ==========================================
// FUNCIÓN PARA CARGAR PRODUCTOS DESDE EL BACKEND
// ==========================================
async function cargarProductos() {
    try {
        // Mostrar mensaje de carga
        var container = document.getElementById('productos-container');
        container.innerHTML = `
            <div style="grid-column: 1 / -1; text-align: center; padding: 60px 20px;">
                <div style="font-size: 40px; margin-bottom: 20px;">⏳</div>
                <h3 style="color: #0a192f;">Cargando repuestos...</h3>
            </div>
        `;

        // Obtener productos desde la API
        repuestosData = await obtenerProductos();
        
        if (repuestosData.length === 0) {
            container.innerHTML = `
                <div style="grid-column: 1 / -1; text-align: center; padding: 60px 20px; background: white; border-radius: 12px;">
                    <div style="font-size: 60px; margin-bottom: 20px;">📦</div>
                    <h3 style="color: #0a192f; font-size: 24px;">No hay repuestos disponibles</h3>
                    <p style="color: #666; margin-top: 10px;">Agrega productos desde el panel de administración</p>
                </div>
            `;
            return;
        }

        // Renderizar los productos
        renderizarRepuestos(repuestosData);
        
        console.log('✅ Productos cargados desde el backend:', repuestosData.length);
    } catch (error) {
        console.error('❌ Error al cargar productos:', error);
        var container = document.getElementById('productos-container');
        container.innerHTML = `
            <div style="grid-column: 1 / -1; text-align: center; padding: 60px 20px; background: white; border-radius: 12px;">
                <div style="font-size: 60px; margin-bottom: 20px;">❌</div>
                <h3 style="color: #dc2626; font-size: 24px;">Error al cargar productos</h3>
                <p style="color: #666; margin-top: 10px;">Asegúrate que el servidor esté corriendo (node server.js)</p>
                <p style="color: #999; font-size: 14px; margin-top: 5px;">http://localhost:3000</p>
            </div>
        `;
    }
}

// ==========================================
// FUNCIÓN PARA RENDERIZAR REPUESTOS
// ==========================================
function renderizarRepuestos(repuestos) {
    var container = document.getElementById('productos-container');
    container.innerHTML = '';

    if (repuestos.length === 0) {
        container.innerHTML = `
            <div style="grid-column: 1 / -1; text-align: center; padding: 60px 20px; background: white; border-radius: 12px;">
                <div style="font-size: 60px; margin-bottom: 20px;">🔍</div>
                <h3 style="color: #0a192f; font-size: 24px;">No se encontraron repuestos</h3>
                <p style="color: #666; margin-top: 10px;">Intenta con otros filtros de búsqueda</p>
            </div>
        `;
        return;
    }

    repuestos.forEach(function(repuesto) {
        var etiquetaHTML = '';
        if (repuesto.precio_original) {
            etiquetaHTML = '<span class="etiqueta oferta">🔥 OFERTA</span>';
        }

        var precioOriginalHTML = '';
        if (repuesto.precio_original) {
            precioOriginalHTML = '<span>$' + Number(repuesto.precio_original).toLocaleString('es-CL') + '</span>';
        }

        var cardHTML = `
            <div class="producto-card">
                <div class="img-container" style="background: linear-gradient(135deg, #0a192f, #1a3a6b); display: flex; align-items: center; justify-content: center; font-size: 80px; color: #f97316;">
                    ${repuesto.emoji || '🔧'}
                    ${etiquetaHTML}
                </div>
                <div class="info">
                    <h3>${repuesto.nombre}</h3>
                    <p class="precio">$${Number(repuesto.precio).toLocaleString('es-CL')} ${precioOriginalHTML}</p>
                    <p class="compatibilidad">✅ ${repuesto.compatibilidad}</p>
                    <p class="vendedor"><i>Vendido por: ${repuesto.vendedor || 'HDRCrepuestos'}</i></p>
                    <button class="btn-comprar" data-id="${repuesto.id}">Ver detalle</button>
                </div>
            </div>
        `;

        container.innerHTML += cardHTML;
    });

    // Reconectar botones
    var botones = document.querySelectorAll('.btn-comprar');
    for (var i = 0; i < botones.length; i++) {
        (function(boton) {
            var id = parseInt(boton.getAttribute('data-id'));
            boton.addEventListener('click', function() {
                abrirModal(id);
            });
        })(botones[i]);
    }
}

// ==========================================
// FUNCIÓN PARA FILTRAR REPUESTOS
// ==========================================
function filtrarRepuestos() {
    var filtroModelo = document.getElementById('filtro-modelo').value;
    var filtroAnio = document.getElementById('filtro-anio').value;
    var filtroCategoria = document.getElementById('filtro-categoria').value;
    var filtroTexto = document.getElementById('filtro-texto').value.toLowerCase().trim();

    var repuestosFiltrados = repuestosData.filter(function(repuesto) {
        if (filtroModelo && repuesto.compatibilidad.indexOf('Grand i10') === -1) {
            return false;
        }

        if (filtroAnio) {
            var anios = (repuesto.anio || '2017-2020').split('-');
            var anioInicio = parseInt(anios[0]);
            var anioFin = parseInt(anios[1]);
            var anioSeleccionado = parseInt(filtroAnio);
            
            if (anioSeleccionado < anioInicio || anioSeleccionado > anioFin) {
                return false;
            }
        }

        if (filtroCategoria && repuesto.categoria !== filtroCategoria) {
            return false;
        }

        if (filtroTexto && repuesto.nombre.toLowerCase().indexOf(filtroTexto) === -1) {
            return false;
        }

        return true;
    });

    renderizarRepuestos(repuestosFiltrados);
}

// ==========================================
// FUNCIÓN PARA ABRIR EL MODAL
// ==========================================
async function abrirModal(id) {
    repuestoActualId = id;
    
    // Buscar el repuesto en los datos locales (ya cargados)
    var repuesto = repuestosData.find(function(r) {
        return r.id === id;
    });
    
    if (!repuesto) {
        alert('Repuesto no encontrado');
        return;
    }

    var modal = document.getElementById('modal-detalle');
    var modalImgContainer = document.getElementById('modal-img-container');
    var modalTitulo = document.getElementById('modal-titulo');
    var modalPrecio = document.getElementById('modal-precio');
    var modalPrecioOriginal = document.getElementById('modal-precio-original');
    var modalCompatibilidad = document.getElementById('modal-compatibilidad');
    var modalDescripcion = document.getElementById('modal-descripcion');
    var modalCategoria = document.getElementById('modal-categoria');
    var modalCodigo = document.getElementById('modal-codigo');
    var modalStock = document.getElementById('modal-stock');
    var modalVendedor = document.getElementById('modal-vendedor');
    var modalGarantia = document.getElementById('modal-garantia');

    modalImgContainer.textContent = repuesto.emoji || '🔧';
    modalTitulo.textContent = repuesto.nombre;
    modalPrecio.textContent = '$' + Number(repuesto.precio).toLocaleString('es-CL');
    
    if (repuesto.precio_original) {
        modalPrecioOriginal.textContent = '$' + Number(repuesto.precio_original).toLocaleString('es-CL');
        modalPrecioOriginal.style.display = 'inline';
    } else {
        modalPrecioOriginal.style.display = 'none';
    }
    
    modalCompatibilidad.textContent = '✅ ' + repuesto.compatibilidad;
    modalDescripcion.textContent = repuesto.descripcion;
    modalCategoria.textContent = repuesto.categoria;
    modalCodigo.textContent = repuesto.codigo || 'N/A';
    modalStock.textContent = (repuesto.stock || 0) + ' unidades disponibles';
    modalVendedor.textContent = repuesto.vendedor || 'HDRCrepuestos';
    modalGarantia.textContent = repuesto.garantia || '6 meses';

    modal.style.display = 'flex';
    modal.style.opacity = '0';
    
    setTimeout(function() {
        modal.style.opacity = '1';
    }, 50);

    document.body.style.overflow = 'hidden';
}

// ==========================================
// FUNCIÓN PARA CERRAR EL MODAL
// ==========================================
function cerrarModal() {
    var modal = document.getElementById('modal-detalle');
    modal.style.opacity = '0';
    
    setTimeout(function() {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }, 300);
}

// ==========================================
// FUNCIONES DEL CARRITO
// ==========================================
function agregarAlCarrito(id) {
    var repuesto = repuestosData.find(function(r) {
        return r.id === id;
    });
    
    if (!repuesto) {
        alert('Repuesto no encontrado');
        return;
    }

    var itemExistente = carrito.find(function(item) {
        return item.id === id;
    });

    if (itemExistente) {
        itemExistente.cantidad++;
    } else {
        carrito.push({
            id: repuesto.id,
            nombre: repuesto.nombre,
            precio: Number(repuesto.precio),
            emoji: repuesto.emoji || '🔧',
            cantidad: 1
        });
    }

    actualizarCarrito();
    cerrarModal();
    mostrarNotificacion('✅ ' + repuesto.nombre + ' agregado al carrito');
}

function actualizarCarrito() {
    var contenedor = document.getElementById('carrito-contenido');
    var totalPrecio = document.getElementById('carrito-total-precio');
    var contador = document.getElementById('carrito-contador');
    var btnComprar = document.getElementById('btn-finalizar-compra');

    var totalItems = 0;
    var totalPrecioCalculado = 0;

    carrito.forEach(function(item) {
        totalItems += item.cantidad;
        totalPrecioCalculado += item.precio * item.cantidad;
    });

    contador.textContent = totalItems;
    totalPrecio.textContent = '$' + totalPrecioCalculado.toLocaleString('es-CL');
    btnComprar.disabled = (carrito.length === 0);

    if (carrito.length === 0) {
        contenedor.innerHTML = `
            <div class="carrito-vacio">
                <div style="font-size: 60px; margin-bottom: 15px;">🛒</div>
                <p>Tu carrito está vacío</p>
                <p style="font-size: 14px; color: #999; margin-top: 10px;">Agrega repuestos desde el detalle</p>
            </div>
        `;
        return;
    }

    var html = '';
    carrito.forEach(function(item) {
        html += `
            <div class="carrito-item">
                <div class="item-emoji">${item.emoji}</div>
                <div class="item-info">
                    <h4>${item.nombre}</h4>
                    <div class="item-precio">$${item.precio.toLocaleString('es-CL')}</div>
                    <div class="item-cantidad">
                        <button onclick="cambiarCantidad(${item.id}, -1)">−</button>
                        <span>${item.cantidad}</span>
                        <button onclick="cambiarCantidad(${item.id}, 1)">+</button>
                    </div>
                </div>
                <button class="item-eliminar" onclick="eliminarDelCarrito(${item.id})">✕</button>
            </div>
        `;
    });

    contenedor.innerHTML = html;
}

function cambiarCantidad(id, cambio) {
    var item = carrito.find(function(i) {
        return i.id === id;
    });

    if (!item) return;

    item.cantidad += cambio;

    if (item.cantidad <= 0) {
        eliminarDelCarrito(id);
    } else {
        actualizarCarrito();
    }
}

function eliminarDelCarrito(id) {
    carrito = carrito.filter(function(item) {
        return item.id !== id;
    });
    actualizarCarrito();
}

function finalizarCompra() {
    if (carrito.length === 0) {
        alert('🛒 Tu carrito está vacío');
        return;
    }

    var total = 0;
    var mensaje = '🎉 ¡Compra realizada con éxito!\n\n';
    mensaje += '📦 Productos:\n';
    carrito.forEach(function(item) {
        var subtotal = item.precio * item.cantidad;
        total += subtotal;
        mensaje += '  ' + item.emoji + ' ' + item.nombre + ' x' + item.cantidad + ' = $' + subtotal.toLocaleString('es-CL') + '\n';
    });
    mensaje += '\n💰 Total: $' + total.toLocaleString('es-CL');
    mensaje += '\n\n📦 En breve recibirás un correo con los detalles de tu pedido.';
    mensaje += '\n\n¡Gracias por comprar en HDRCrepuestos!';

    alert(mensaje);

    carrito = [];
    actualizarCarrito();
    cerrarCarrito();
}

function abrirCarrito() {
    var panel = document.getElementById('carrito-panel');
    var overlay = document.getElementById('carrito-overlay');
    panel.classList.add('abierto');
    overlay.style.display = 'block';
    document.body.style.overflow = 'hidden';
}

function cerrarCarrito() {
    var panel = document.getElementById('carrito-panel');
    var overlay = document.getElementById('carrito-overlay');
    panel.classList.remove('abierto');
    overlay.style.display = 'none';
    document.body.style.overflow = 'auto';
}

function mostrarNotificacion(mensaje) {
    var notificacion = document.createElement('div');
    notificacion.style.cssText = `
        position: fixed;
        bottom: 100px;
        right: 30px;
        background: #0a192f;
        color: white;
        padding: 15px 25px;
        border-radius: 10px;
        border-left: 4px solid #f97316;
        box-shadow: 0 6px 25px rgba(0,0,0,0.2);
        z-index: 99999;
        font-size: 16px;
        max-width: 350px;
        font-weight: 500;
        animation: slideInNotification 0.4s ease;
    `;
    notificacion.textContent = mensaje;

    document.body.appendChild(notificacion);

    setTimeout(function() {
        notificacion.style.opacity = '0';
        notificacion.style.transition = 'opacity 0.3s';
        setTimeout(function() {
            document.body.removeChild(notificacion);
        }, 300);
    }, 3000);
}

// Agregar animación CSS para la notificación
var style = document.createElement('style');
style.textContent = `
    @keyframes slideInNotification {
        from {
            transform: translateX(100px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
`;
document.head.appendChild(style);

// ==========================================
// INICIALIZAR TODO AL CARGAR LA PÁGINA
// ==========================================
document.addEventListener('DOMContentLoaded', function() {
    // 1. Cargar productos desde el backend
    cargarProductos();

    // 2. Configurar filtros
    document.getElementById('filtro-modelo').addEventListener('change', filtrarRepuestos);
    document.getElementById('filtro-anio').addEventListener('change', filtrarRepuestos);
    document.getElementById('filtro-categoria').addEventListener('change', filtrarRepuestos);
    
    var timeoutId;
    document.getElementById('filtro-texto').addEventListener('input', function() {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(filtrarRepuestos, 300);
    });
    document.getElementById('btn-buscar').addEventListener('click', filtrarRepuestos);

    // 3. Configurar carrito
    document.getElementById('btn-abrir-carrito').addEventListener('click', abrirCarrito);
    document.getElementById('cerrar-carrito').addEventListener('click', cerrarCarrito);
    document.getElementById('carrito-overlay').addEventListener('click', cerrarCarrito);
    document.getElementById('btn-finalizar-compra').addEventListener('click', finalizarCompra);

    // 4. Configurar botón "Agregar al carrito" en el modal
    document.getElementById('btn-agregar-carrito').addEventListener('click', function() {
        if (repuestoActualId) {
            agregarAlCarrito(repuestoActualId);
        }
    });

    // 5. Configurar cierre del modal
    document.querySelector('.modal-cerrar').addEventListener('click', cerrarModal);
    document.getElementById('modal-detalle').addEventListener('click', function(event) {
        if (event.target === this) {
            cerrarModal();
        }
    });

    document.addEventListener('keydown', function(event) {
        if (event.key === 'Escape') {
            cerrarModal();
        }
    });

    // 6. Inicializar carrito
    actualizarCarrito();

    console.log('🚀 HDRCrepuestos cargado correctamente');
    console.log('🔗 Conectado al backend en http://localhost:3000');
});