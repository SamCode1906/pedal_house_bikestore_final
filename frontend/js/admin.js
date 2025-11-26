// admin.js - Panel de administración CORREGIDO
console.log('✅ admin.js cargado');

let productosData = [];

// Verificar si es administrador al cargar la página
document.addEventListener('DOMContentLoaded', function() {
    verificarAdmin();
    cargarDashboard();
});

function verificarAdmin() {
    const user = JSON.parse(localStorage.getItem('user'));
    const token = localStorage.getItem('token');
    
    console.log('🔐 Verificando admin...', { user, token: token ? '✅ Existe' : '❌ No existe' });
    
    if (!user || user.rol !== 'Administrador' || !token) {
        mostrarModal('Acceso Denegado', '❌ No tienes permisos de administrador o no has iniciado sesión');
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 3000);
        return false;
    }
    return true;
}

function getAuthHeaders() {
    const token = localStorage.getItem('token');
    return {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
    };
}

async function cargarDashboard() {
    if (!verificarAdmin()) return;

    try {
        console.log('📊 Cargando dashboard...');
        
        // Cargar estadísticas
        const statsResponse = await fetch('http://localhost:3000/api/sales/dashboard', {
            headers: getAuthHeaders()
        });

        if (statsResponse.ok) {
            const dashboard = await statsResponse.json();
            actualizarEstadisticas(dashboard);
        } else {
            console.error('Error cargando estadísticas:', await statsResponse.json());
        }

        // Cargar ventas
        await cargarVentas();
        
        // Cargar productos
        await cargarProductos();
        
        // Cargar clientes
        await cargarClientes();

    } catch (error) {
        console.error('Error cargando dashboard:', error);
        mostrarModal('Error', '❌ Error cargando el panel de administración');
    }
}

function actualizarEstadisticas(dashboard) {
    if (dashboard.resumen) {
        document.getElementById('total-ventas').textContent = `$${dashboard.resumen.ingresos_totales?.toLocaleString('es-CO') || '0'}`;
        document.getElementById('total-ventas-count').textContent = dashboard.resumen.total_ventas || '0';
        document.getElementById('total-productos').textContent = dashboard.resumen.total_productos || '0';
        document.getElementById('total-clientes').textContent = dashboard.resumen.total_clientes || '0';
    }
}

async function cargarVentas() {
    try {
        console.log('📦 Cargando ventas...');
        const response = await fetch('http://localhost:3000/api/sales/all', {
            headers: getAuthHeaders()
        });

        const ventas = await response.json();
        console.log('🛍️ Ventas cargadas:', ventas);
        
        if (response.ok) {
            mostrarVentas(ventas);
        } else {
            document.getElementById('ventas-list').innerHTML = '<p>Error cargando ventas: ' + (ventas.error || 'Desconocido') + '</p>';
        }
    } catch (error) {
        console.error('Error cargando ventas:', error);
        document.getElementById('ventas-list').innerHTML = '<p>Error de conexión al cargar ventas</p>';
    }
}

function mostrarVentas(ventas) {
    const contenedor = document.getElementById('ventas-list');
    
    if (ventas.length === 0) {
        contenedor.innerHTML = '<p>No hay ventas registradas</p>';
        return;
    }

    contenedor.innerHTML = `
        <table class="tabla-ventas">
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Fecha</th>
                    <th>Cliente</th>
                    <th>Productos</th>
                    <th>Total</th>
                    <th>Método</th>
                </tr>
            </thead>
            <tbody>
                ${ventas.map(venta => `
                    <tr>
                        <td>#${venta.id_venta}</td>
                        <td>${new Date(venta.fecha).toLocaleDateString()}</td>
                        <td>${venta.nombre} ${venta.apellido}<br><small>${venta.correo}</small></td>
                        <td>${venta.productos || 'N/A'}<br><small>${venta.total_productos} productos</small></td>
                        <td>$${venta.total?.toLocaleString('es-CO') || '0'}</td>
                        <td>${venta.metodo_pago}</td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

async function cargarProductos() {
    try {
        console.log('🏪 Cargando productos...');
        const response = await fetch('http://localhost:3000/api/products');
        const productos = await response.json();
        console.log('📦 Productos cargados:', productos);
        
        if (response.ok) {
            productosData = productos;
            mostrarProductos(productos);
        } else {
            document.getElementById('productos-list').innerHTML = '<p>Error cargando productos: ' + (productos.error || 'Desconocido') + '</p>';
        }
    } catch (error) {
        console.error('Error cargando productos:', error);
        document.getElementById('productos-list').innerHTML = '<p>Error de conexión al cargar productos</p>';
    }
}

function mostrarProductos(productos) {
    const contenedor = document.getElementById('productos-list');
    
    if (productos.length === 0) {
        contenedor.innerHTML = '<p>No hay productos registrados</p>';
        return;
    }

    contenedor.innerHTML = `
        <table class="tabla-productos">
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Nombre</th>
                    <th>Precio</th>
                    <th>Categoría</th>
                    <th>Stock</th>
                    <th>Acciones</th>
                </tr>
            </thead>
            <tbody>
                ${productos.map(producto => `
                    <tr>
                        <td>${producto.id_producto}</td>
                        <td>${producto.nombre_producto}</td>
                        <td>$${producto.precio_producto?.toLocaleString('es-CO') || '0'}</td>
                        <td>${producto.nombre_categoria}</td>
                        <td>${producto.stock}</td>
                        <td>
                            <button class="btn-editar" onclick="editarProducto(${producto.id_producto})">✏️</button>
                            <button class="btn-eliminar" onclick="eliminarProducto(${producto.id_producto})">🗑️</button>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

async function cargarClientes() {
    try {
        console.log('👥 Cargando clientes...');
        const response = await fetch('http://localhost:3000/api/auth/users', {
            headers: getAuthHeaders()
        });
        
        const clientes = await response.json();
        console.log('👤 Clientes cargados:', clientes);
        
        if (response.ok) {
            mostrarClientes(clientes);
        } else {
            document.getElementById('clientes-list').innerHTML = '<p>Error cargando clientes: ' + (clientes.error || 'Desconocido') + '</p>';
        }
    } catch (error) {
        console.error('Error cargando clientes:', error);
        document.getElementById('clientes-list').innerHTML = '<p>Error de conexión al cargar clientes</p>';
    }
}

function mostrarClientes(clientes) {
    const contenedor = document.getElementById('clientes-list');
    
    if (clientes.length === 0) {
        contenedor.innerHTML = '<p>No hay clientes registrados</p>';
        return;
    }

    contenedor.innerHTML = `
        <table class="tabla-ventas">
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Nombre</th>
                    <th>Email</th>
                    <th>Teléfono</th>
                    <th>Rol</th>
                </tr>
            </thead>
            <tbody>
                ${clientes.map(cliente => `
                    <tr>
                        <td>${cliente.id_usuario}</td>
                        <td>${cliente.nombre} ${cliente.apellido}</td>
                        <td>${cliente.correo}</td>
                        <td>${cliente.telefono || 'N/A'}</td>
                        <td><strong>${cliente.rol}</strong></td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

function cambiarTab(tabName) {
    // Ocultar todas las tabs
    document.querySelectorAll('.admin-section').forEach(section => {
        section.style.display = 'none';
    });
    
    // Remover active de todos los botones
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Mostrar tab seleccionada
    document.getElementById(`tab-${tabName}`).style.display = 'block';
    event.target.classList.add('active');
}

function mostrarModalProducto() {
    document.getElementById('modal-producto-titulo').textContent = 'Agregar Producto';
    document.getElementById('form-producto').reset();
    document.getElementById('producto-id').value = '';
    document.getElementById('modal-producto').style.display = 'flex';
}

function ocultarModalProducto() {
    document.getElementById('modal-producto').style.display = 'none';
}

function editarProducto(id) {
    const producto = productosData.find(p => p.id_producto === id);
    if (producto) {
        document.getElementById('modal-producto-titulo').textContent = 'Editar Producto';
        document.getElementById('producto-id').value = producto.id_producto;
        document.getElementById('producto-nombre').value = producto.nombre_producto;
        document.getElementById('producto-precio').value = producto.precio_producto;
        document.getElementById('producto-descripcion').value = producto.descripcion_producto || '';
        document.getElementById('producto-imagen').value = producto.imagen_producto || '';
        document.getElementById('producto-categoria').value = producto.nombre_categoria;
        document.getElementById('producto-stock').value = producto.entradas || 0;
        document.getElementById('modal-producto').style.display = 'flex';
    }
}

async function eliminarProducto(id) {
    if (confirm('¿Estás seguro de eliminar este producto?')) {
        try {
            const response = await fetch(`http://localhost:3000/api/products/${id}`, {
                method: 'DELETE',
                headers: getAuthHeaders()
            });
            
            if (response.ok) {
                mostrarModal('Éxito', '✅ Producto eliminado correctamente');
                cargarProductos();
            } else {
                const error = await response.json();
                mostrarModal('Error', '❌ ' + (error.error || 'Error eliminando producto'));
            }
        } catch (error) {
            console.error('Error eliminando producto:', error);
            mostrarModal('Error', '❌ Error de conexión');
        }
    }
}


// Manejar envío del formulario de producto
document.getElementById('form-producto').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const productoData = {
        nombre_producto: document.getElementById('producto-nombre').value,
        precio_producto: parseFloat(document.getElementById('producto-precio').value),
        descripcion_producto: document.getElementById('producto-descripcion').value,
        imagen_producto: document.getElementById('producto-imagen').value,
        nombre_categoria: document.getElementById('producto-categoria').value,
        entradas: parseInt(document.getElementById('producto-stock').value)
    };

    const id = document.getElementById('producto-id').value;
    const url = id ? `http://localhost:3000/api/products/${id}` : 'http://localhost:3000/api/products';
    const method = id ? 'PUT' : 'POST';

    try {
        const response = await fetch(url, {
            method: method,
            headers: getAuthHeaders(),
            body: JSON.stringify(productoData)
        });

        if (response.ok) {
            mostrarModal('Éxito', `✅ Producto ${id ? 'actualizado' : 'creado'} correctamente`);
            ocultarModalProducto();
            cargarProductos();
        } else {
            const error = await response.json();
            mostrarModal('Error', `❌ ${error.error}`);
        }
    } catch (error) {
        console.error('Error guardando producto:', error);
        mostrarModal('Error', '❌ Error de conexión');
    }
});

function logout() {
    if (confirm('¿Cerrar sesión?')) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = 'index.html';
    }
}