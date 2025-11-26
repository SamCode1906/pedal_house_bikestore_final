// checkout.js - Sistema de finalización de compra CORREGIDO - PUERTO 3000
console.log('✅ checkout.js cargado - Puerto 3000');

// Función principal para procesar compra
async function procesarCompra() {
    console.log('🛒 Iniciando proceso de compra...');
    
    const carrito = JSON.parse(localStorage.getItem('carrito')) || [];
    console.log('📦 Carrito actual:', carrito);

    // Validar carrito vacío
    if (carrito.length === 0) {
        mostrarModal("Carrito vacío", "Tu carrito está vacío. Agrega productos para continuar 🛒");
        return;
    }

    // Validar sesión
    const token = localStorage.getItem('token');
    if (!token) {
        mostrarModal("Inicia sesión", "Debes iniciar sesión para completar tu compra ⚠️", () => {
            if (typeof mostrarModalLogin === 'function') mostrarModalLogin();
        });
        return;
    }

    // Calcular total
    const total = carrito.reduce((sum, item) => sum + (item.precio * item.cantidad), 0);

    // Mostrar modal para pedir datos de envío
    mostrarModalDatosEnvio(total, carrito);
}

// Modal para pedir datos de envío y pago
function mostrarModalDatosEnvio(total, carrito) {
    // Crear modal personalizado para datos
    const modal = document.createElement('div');
    modal.id = 'modal-datos-envio';
    modal.className = 'modal-custom';
    modal.innerHTML = `
        <div class="modal-content-custom" style="max-width: 500px;">
            <h2>📦 Datos de Envío</h2>
            <div style="text-align: left; margin: 20px 0;">
                <div style="margin-bottom: 15px;">
                    <label><strong>Dirección de envío:</strong></label>
                    <input type="text" id="input-direccion" placeholder="Ingresa tu dirección completa" 
                           style="width: 100%; padding: 10px; margin-top: 5px; border: 1px solid #ddd; border-radius: 5px;">
                </div>
                <div style="margin-bottom: 15px;">
                    <label><strong>Método de pago:</strong></label>
                    <select id="select-metodo-pago" style="width: 100%; padding: 10px; margin-top: 5px; border: 1px solid #ddd; border-radius: 5px;">
                        <option value="Efectivo">Efectivo</option>
                        <option value="Tarjeta">Tarjeta</option>
                    </select>
                </div>
                <div style="background: #f8f9fa; padding: 15px; border-radius: 5px; margin: 15px 0;">
                    <strong>Resumen:</strong><br>
                    Total: <strong>$${total.toLocaleString('es-CO')}</strong><br>
                    Productos: ${carrito.length} items
                </div>
            </div>
            <div style="display: flex; gap: 10px;">
                <button id="btn-cancelar" style="background: #6c757d; flex: 1;">Cancelar</button>
                <button id="btn-confirmar" style="background: #28a745; flex: 1;">Finalizar Compra</button>
            </div>
        </div>
    `;

    document.body.appendChild(modal);
    modal.style.display = 'flex';

    // Configurar botones
    document.getElementById('btn-cancelar').onclick = function() {
        document.body.removeChild(modal);
    };

    document.getElementById('btn-confirmar').onclick = async function() {
        const direccion = document.getElementById('input-direccion').value;
        const metodoPago = document.getElementById('select-metodo-pago').value;

        if (!direccion.trim()) {
            alert('❌ Por favor ingresa tu dirección de envío');
            return;
        }

        // Deshabilitar botón mientras procesa
        document.getElementById('btn-confirmar').disabled = true;
        document.getElementById('btn-confirmar').textContent = 'Procesando...';

        await finalizarCompraBackend(total, direccion, metodoPago, carrito);
        
        // Cerrar modal
        document.body.removeChild(modal);
    };
}

// Función que se conecta al backend para guardar la venta
async function finalizarCompraBackend(total, direccion, metodoPago, carrito) {
    try {
        console.log('🚀 Enviando datos al backend...');
        const token = localStorage.getItem('token');

        // ✅ VALIDACIÓN EN FRONTEND
        if (!token) {
            throw new Error('No hay token de autenticación');
        }

        if (!direccion || direccion.trim() === '') {
            throw new Error('La dirección es requerida');
        }

        if (carrito.length === 0) {
            throw new Error('El carrito está vacío');
        }

        // Preparar datos para el backend - CON VALIDACIÓN
        const ventaData = {
            direccion: direccion.trim(),
            metodo_pago: metodoPago,
            items: carrito.map(item => {
                // Validar cada item
                if (!item.id_producto || !item.cantidad || !item.precio) {
                    throw new Error(`Producto inválido en carrito: ${JSON.stringify(item)}`);
                }
                
                return {
                    id_producto: parseInt(item.id_producto),
                    cantidad: parseInt(item.cantidad),
                    precio: parseFloat(item.precio)
                };
            })
        };

        console.log('📤 Datos validados a enviar:', ventaData);

        // ENVIAR AL BACKEND
        const response = await fetch('http://localhost:3000/api/sales/create', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(ventaData)
        });

        const result = await response.json();
        console.log('📥 Respuesta del backend:', result);

        if (response.ok) {
            
        
            
            // ✅ COMPRA EXITOSA - GUARDADA EN BASE DE DATOS
            mostrarModal(
                "🎉 ¡Compra Exitosa!",
                `Tu pedido ha sido procesado correctamente y guardado en la base de datos.<br><br>
                 📦 <strong>Número de orden:</strong> #${result.ventaId}<br>
                 💰 <strong>Total:</strong> $${result.total.toLocaleString('es-CO')}<br>
                 📍 <strong>Dirección:</strong> ${direccion}<br>
                 💳 <strong>Método de pago:</strong> ${metodoPago}<br><br>
                 Recibirás tu pedido en 3-5 días hábiles. 🚚`,
                () => {
                    // Limpiar carrito y redirigir
                    localStorage.removeItem('carrito');
                    if (typeof cargarItemsCarrito === 'function') cargarItemsCarrito();
                    if (typeof actualizarContadorCarrito === 'function') actualizarContadorCarrito();
                    window.location.href = 'index.html';
                },
                "Continuar"
            );
            
            console.log('✅ Venta guardada en BD. ID:', result.ventaId);

        } else {
            // ❌ ERROR DEL BACKEND
            console.error('❌ Error del backend:', result);
            mostrarModal(
                "❌ Error en la compra",
                `No se pudo procesar la compra: ${result.error || 'Error desconocido'}<br><br>
                 Por favor, intenta nuevamente.`,
                null,
                "Entendido"
            );
        }

    } catch (error) {
        console.error('❌ Error de validación:', error);
        mostrarModal(
            "❌ Error de validación",
            `Error en los datos: ${error.message}`,
            null,
            "Entendido"
        );
    }
}

// Función para ver historial de compras
async function verHistorialCompras() {
    try {
        const token = localStorage.getItem('token');
        if (!token) {
            mostrarModal("Inicia sesión", "Debes iniciar sesión para ver tu historial ⚠️");
            return;
        }

        // PUERTO 3000
        const response = await fetch('http://localhost:3000/api/sales/my-orders', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const ventas = await response.json();

        if (response.ok) {
            if (ventas.length === 0) {
                mostrarModal("Historial vacío", "No tienes compras registradas 📝");
                return;
            }

            let mensaje = '<div style="text-align: left; max-height: 400px; overflow-y: auto;">';
            mensaje += '<h3>🛍️ TU HISTORIAL DE COMPRAS</h3>';
            
            ventas.forEach((venta, index) => {
                mensaje += `
                    <div style="border-bottom: 1px solid #eee; padding: 10px 0; margin-bottom: 10px;">
                        <strong>📦 Orden #${venta.id_venta}</strong><br>
                        📅 ${new Date(venta.fecha).toLocaleDateString()}<br>
                        📍 ${venta.direccion}<br>
                        💳 ${venta.metodo_pago}<br>
                        🛒 ${venta.nombre_producto} x${venta.cantidad}<br>
                        💰 $${venta.precio_unitario?.toLocaleString('es-CO') || '0'} c/u<br>
                        💵 <strong>Total: $${venta.total?.toLocaleString('es-CO') || '0'}</strong>
                    </div>
                `;
            });
            
            mensaje += '</div>';

            mostrarModal("Tus Compras", mensaje);

        } else {
            mostrarModal("Error", "No se pudo cargar el historial ❌");
        }

    } catch (error) {
        console.error('Error al obtener historial:', error);
        mostrarModal("Error", "Error al cargar el historial ❌");
    }
}

// Hacer funciones globales
window.procesarCompra = procesarCompra;
window.verHistorialCompras = verHistorialCompras;
window.finalizarCompraBackend = finalizarCompraBackend;