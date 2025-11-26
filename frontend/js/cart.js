// cart.js - Sistema de carrito CORREGIDO
console.log('✅ cart.js cargado - Versión corregida');

let carrito = JSON.parse(localStorage.getItem('carrito')) || [];

// Función para agregar productos al carrito (CORREGIDA)
function agregarAlCarrito(productId, nombre, precio, imagen) {
    console.log('🛒 Intentando agregar producto:', { productId, nombre, precio, imagen });
    
    const token = localStorage.getItem('token');
    
    if (!token) {
        // ✅ CAMBIADO: alert por mostrarModal
        mostrarModal('Iniciar Sesión', '⚠️ Debes iniciar sesión para agregar productos al carrito', () => {
            if (typeof mostrarModalLogin === 'function') {
                mostrarModalLogin();
            }
        });
        return false;
    }

    // Buscar si el producto ya está en el carrito
    const itemExistente = carrito.find(item => item.id_producto == productId);
    
    if (itemExistente) {
        itemExistente.cantidad += 1;
        console.log('➕ Producto existente, cantidad aumentada:', itemExistente);
    } else {
        const nuevoItem = {
            id_producto: parseInt(productId),
            nombre: nombre,
            precio: parseFloat(precio),
            imagen: imagen,
            cantidad: 1
        };
        carrito.push(nuevoItem);
        console.log('🆕 Nuevo producto agregado:', nuevoItem);
    }
    
    // Guardar en localStorage
    localStorage.setItem('carrito', JSON.stringify(carrito));
    console.log('💾 Carrito guardado en localStorage:', carrito);
    
    // Actualizar interfaz
    actualizarContadorCarrito();
    
    // Mostrar notificación
    // ✅ CAMBIADO: alert por mostrarModal
    mostrarModal('Carrito', '✅ Producto agregado al carrito correctamente');
    return true;
}

// Función para mostrar notificaciones del carrito (ACTUALIZADA)
function mostrarNotificacionCarrito(mensaje) {
    // ✅ SIEMPRE usar el modal personalizado
    mostrarModal('Carrito', mensaje);
}

// Actualizar contador del carrito
function actualizarContadorCarrito() {
    const totalItems = carrito.reduce((sum, item) => sum + item.cantidad, 0);
    console.log('🔢 Actualizando contador:', totalItems, 'productos');
    
    // Buscar todos los íconos de carrito
    const cartIcons = document.querySelectorAll('.nav-icons-elegant .icon, .nav-icons .icon');
    
    cartIcons.forEach(icon => {
        if (totalItems > 0) {
            icon.innerHTML = `🛒 <span class="cart-counter">${totalItems}</span>`;
        } else {
            icon.innerHTML = '🛒';
        }
    });
}

// Cargar items del carrito en la página del carrito
function cargarItemsCarrito() {
    console.log('📦 Cargando items del carrito...');
    const carrito = JSON.parse(localStorage.getItem('carrito')) || [];
    const contenedor = document.getElementById('cart-items');
    let subtotal = 0;

    if (!contenedor) {
        console.log('❌ No se encontró el contenedor del carrito');
        return;
    }

    console.log('🛒 Productos en carrito:', carrito);

    if (carrito.length === 0) {
        contenedor.innerHTML = '<p class="empty-cart">Tu carrito está vacío</p>';
        if (document.getElementById('subtotal')) {
            document.getElementById('subtotal').textContent = '$0';
        }
        if (document.getElementById('total')) {
            document.getElementById('total').textContent = '$0';
        }
        return;
    }

    contenedor.innerHTML = carrito.map(item => {
        const totalItem = item.precio * item.cantidad;
        subtotal += totalItem;
        
        return `
            <div class="cart-item">
                <img src="${item.imagen}" alt="${item.nombre}" 
                     onerror="this.src='https://via.placeholder.com/80x80/ccc/fff?text=Imagen'">
                <div class="item-info">
                    <h3>${item.nombre}</h3>
                    <p>$${item.precio.toLocaleString('es-CO')}</p>
                </div>
                <div class="item-controls">
                    <button onclick="actualizarCantidad(${item.id_producto}, -1)">-</button>
                    <span class="cantidad">${item.cantidad}</span>
                    <button onclick="actualizarCantidad(${item.id_producto}, 1)">+</button>
                    <button class="remove-btn" onclick="eliminarDelCarrito(${item.id_producto})">🗑️</button>
                </div>
                <div class="item-total">
                    $${totalItem.toLocaleString('es-CO')}
                </div>
            </div>
        `;
    }).join('');

    if (document.getElementById('subtotal')) {
        document.getElementById('subtotal').textContent = `$${subtotal.toLocaleString('es-CO')}`;
    }
    if (document.getElementById('total')) {
        document.getElementById('total').textContent = `$${subtotal.toLocaleString('es-CO')}`;
    }
    
    console.log('✅ Carrito cargado correctamente');
}

// Actualizar cantidad de productos
function actualizarCantidad(idProducto, cambio) {
    console.log('🔄 Actualizando cantidad:', idProducto, cambio);
    
    let carrito = JSON.parse(localStorage.getItem('carrito')) || [];
    const item = carrito.find(item => item.id_producto == idProducto);
    
    if (item) {
        item.cantidad += cambio;
        if (item.cantidad <= 0) {
            carrito = carrito.filter(item => item.id_producto != idProducto);
        }
        
        localStorage.setItem('carrito', JSON.stringify(carrito));
        cargarItemsCarrito();
        actualizarContadorCarrito();
    }
}

// Eliminar producto del carrito (CORREGIR esta función también)
function eliminarDelCarrito(idProducto) {
    console.log('🗑️ Eliminando producto:', idProducto);
    
    let carrito = JSON.parse(localStorage.getItem('carrito')) || [];
    carrito = carrito.filter(item => item.id_producto != idProducto);
    localStorage.setItem('carrito', JSON.stringify(carrito));
    cargarItemsCarrito();
    actualizarContadorCarrito();
    
    // ✅ CAMBIADO: alert por mostrarModal
    mostrarModal('Carrito', '🗑️ Producto eliminado del carrito correctamente');
}

// Función para mostrar el carrito (CORREGIR esta función también)
function mostrarCarrito() {
    const carrito = JSON.parse(localStorage.getItem('carrito')) || [];
    
    if (carrito.length === 0) {
        // ✅ CAMBIADO: alert por mostrarModal
        mostrarModal('Carrito', '🛒 Tu carrito está vacío');
        return;
    }
    
    // Si estamos en la página del carrito, recargar
    if (window.location.href.includes('carrito.html')) {
        cargarItemsCarrito();
    } else {
        // Si no, redirigir a la página del carrito
        window.location.href = 'carrito.html';
    }
}

// Hacer funciones globales
window.agregarAlCarrito = agregarAlCarrito;
window.mostrarCarrito = mostrarCarrito;
window.actualizarContadorCarrito = actualizarContadorCarrito;
window.cargarItemsCarrito = cargarItemsCarrito;
window.actualizarCantidad = actualizarCantidad;
window.eliminarDelCarrito = eliminarDelCarrito;
window.mostrarNotificacionCarrito = mostrarNotificacionCarrito;

// Inicializar al cargar la página
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Inicializando carrito...');
    actualizarContadorCarrito();
    
    // Si estamos en la página del carrito, cargar los items
    if (window.location.href.includes('carrito.html')) {
        cargarItemsCarrito();
    }
});