const pool = require('../config/database');

// Modelos
const Product = {
    async findById(id) {
        const [rows] = await pool.execute(
            'SELECT * FROM productos WHERE id_producto = ?',
            [id]
        );
        return rows[0];
    }
};

const Sale = {
    async create(saleData) {
        const { id_cliente, direccion, metodo_pago, total, items } = saleData;
        
        const connection = await pool.getConnection();
        try {
            await connection.beginTransaction();

            // 1. Crear la venta
            const [saleResult] = await connection.execute(
                'INSERT INTO ventas (id_cliente, fecha, direccion, metodo_pago, total) VALUES (?, CURDATE(), ?, ?, ?)',
                [id_cliente, direccion, metodo_pago, total]
            );

            const ventaId = saleResult.insertId;

            // 2. Crear detalles de venta y actualizar stock
            for (const item of items) {
                await connection.execute(
                    'INSERT INTO detalle_ventas (id_venta, id_producto, cantidad, precio_unitario) VALUES (?, ?, ?, ?)',
                    [ventaId, item.id_producto, item.cantidad, item.precio_unitario]
                );

                // Actualizar stock
                await connection.execute(
                    'UPDATE productos SET salidas = salidas + ? WHERE id_producto = ?',
                    [item.cantidad, item.id_producto]
                );
            }

            await connection.commit();
            return ventaId;

        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    }
};

const saleController = {
    async createSale(req, res) {
        try {
            console.log('🛒 Iniciando creación de venta...');
            console.log('📦 Datos recibidos:', req.body);
            console.log('👤 Usuario COMPLETO:', req.user);
            
            const { direccion, metodo_pago, items } = req.body;
            
            // ✅ CORREGIDO: Usar 'id' en lugar de 'id_usuario'
            const id_cliente = req.user.id; // ← CAMBIO IMPORTANTE
            
            console.log('🔍 ID Cliente a usar:', id_cliente);

            // Validar que el usuario existe
            if (!id_cliente) {
                return res.status(400).json({ error: 'Usuario no identificado. Vuelve a iniciar sesión.' });
            }

            // Verificar que el usuario existe en la base de datos
            const [usuarios] = await pool.execute(
                'SELECT id_usuario FROM usuarios WHERE id_usuario = ?',
                [id_cliente]
            );

            if (usuarios.length === 0) {
                return res.status(400).json({ error: 'Usuario no encontrado en la base de datos' });
            }

            // ✅ VALIDACIÓN COMPLETA DE DATOS
            if (!direccion || direccion.trim() === '') {
                return res.status(400).json({ error: 'La dirección es requerida' });
            }

            if (!metodo_pago || (metodo_pago !== 'Efectivo' && metodo_pago !== 'Tarjeta')) {
                return res.status(400).json({ error: 'Método de pago debe ser Efectivo o Tarjeta' });
            }

            if (!items || !Array.isArray(items) || items.length === 0) {
                return res.status(400).json({ error: 'No hay productos en la venta' });
            }

            // Validar cada item del carrito
            for (const item of items) {
                if (!item.id_producto || !item.cantidad || item.cantidad <= 0) {
                    return res.status(400).json({ error: 'Datos inválidos en el carrito' });
                }
            }

            console.log('🔍 Verificando productos y stock...');
            
            // Calcular total y verificar stock
            let total = 0;
            const itemsWithPrices = [];

            for (const item of items) {
                console.log('📋 Procesando item:', item);
                
                const product = await Product.findById(item.id_producto);
                if (!product) {
                    console.log('❌ Producto no encontrado ID:', item.id_producto);
                    return res.status(404).json({ error: `Producto ${item.id_producto} no encontrado` });
                }

                console.log('✅ Producto encontrado:', product.nombre_producto);

                // Verificar stock
                if (product.stock < item.cantidad) {
                    console.log('❌ Stock insuficiente:', product.nombre_producto, 'Disponible:', product.stock, 'Solicitado:', item.cantidad);
                    return res.status(400).json({ 
                        error: `Stock insuficiente para ${product.nombre_producto}. Disponible: ${product.stock}` 
                    });
                }

                const itemTotal = product.precio_producto * item.cantidad;
                total += itemTotal;

                // ✅ ASEGURAR QUE TODOS LOS DATOS ESTÉN DEFINIDOS
                itemsWithPrices.push({
                    id_producto: parseInt(item.id_producto),
                    cantidad: parseInt(item.cantidad),
                    precio_unitario: parseFloat(product.precio_producto)
                });
                
                console.log('💰 Item procesado - Subtotal:', itemTotal);
            }

            console.log('🎯 Total calculado:', total);
            console.log('📝 Items con precios:', itemsWithPrices);

            // ✅ VALIDAR QUE EL TOTAL SEA VÁLIDO
            if (total <= 0 || isNaN(total)) {
                return res.status(400).json({ error: 'Total de venta inválido' });
            }

            // Crear venta
            console.log('💾 Guardando venta en BD...');
            const ventaId = await Sale.create({
                id_cliente: parseInt(id_cliente),
                direccion: direccion.trim(),
                metodo_pago: metodo_pago,
                total: parseFloat(total.toFixed(2)),
                items: itemsWithPrices
            });

            console.log('✅ Venta creada exitosamente. ID:', ventaId);

            res.status(201).json({ 
                message: 'Venta realizada exitosamente',
                ventaId,
                total 
            });

        } catch (error) {
            console.error('❌ ERROR COMPLETO procesando venta:', error);
            console.error('❌ Stack trace:', error.stack);
            res.status(500).json({ error: 'Error procesando la venta: ' + error.message });
        }
    },

    async getSalesByUser(req, res) {
        try {
            // ✅ CORREGIDO: Usar 'id' en lugar de 'id_usuario'
            const id_cliente = req.user.id;
            
            const [ventas] = await pool.execute(
                `SELECT v.id_venta, v.fecha, v.direccion, v.metodo_pago, v.total,
                        dv.cantidad, dv.precio_unitario,
                        p.nombre_producto, p.imagen_producto
                 FROM ventas v
                 JOIN detalle_ventas dv ON v.id_venta = dv.id_venta
                 JOIN productos p ON dv.id_producto = p.id_producto
                 WHERE v.id_cliente = ?
                 ORDER BY v.fecha DESC`,
                [id_cliente]
            );

            res.json(ventas);
        } catch (error) {
            console.error('Error obteniendo ventas:', error);
            res.status(500).json({ error: 'Error obteniendo historial de ventas' });
        }
    },

    async getAllSales(req, res) {
        try {
            if (req.user.rol !== 'Administrador') {
                return res.status(403).json({ error: 'No autorizado' });
            }

            const [ventas] = await pool.execute(
                `SELECT v.id_venta, v.fecha, v.direccion, v.metodo_pago, v.total,
                        u.nombre, u.apellido, u.correo,
                        COUNT(dv.id_detalle_venta) as total_productos
                 FROM ventas v
                 JOIN usuarios u ON v.id_cliente = u.id_usuario
                 LEFT JOIN detalle_ventas dv ON v.id_venta = dv.id_venta
                 GROUP BY v.id_venta
                 ORDER BY v.fecha DESC`
            );

            res.json(ventas);
        } catch (error) {
            console.error('Error obteniendo todas las ventas:', error);
            res.status(500).json({ error: 'Error obteniendo ventas' });
        }
    },

    async getSaleDetail(req, res) {
        try {
            const { id } = req.params;
            
            const [venta] = await pool.execute(
                `SELECT v.*, u.nombre, u.apellido, u.correo, u.telefono
                 FROM ventas v
                 JOIN usuarios u ON v.id_cliente = u.id_usuario
                 WHERE v.id_venta = ?`,
                [id]
            );

            const [detalles] = await pool.execute(
                `SELECT dv.*, p.nombre_producto, p.imagen_producto
                 FROM detalle_ventas dv
                 JOIN productos p ON dv.id_producto = p.id_producto
                 WHERE dv.id_venta = ?`,
                [id]
            );

            if (venta.length === 0) {
                return res.status(404).json({ error: 'Venta no encontrada' });
            }

            // ✅ CORREGIDO: Usar 'id' en lugar de 'id_usuario'
            if (req.user.rol !== 'Administrador' && venta[0].id_cliente !== req.user.id) {
                return res.status(403).json({ error: 'No autorizado' });
            }

            res.json({
                venta: venta[0],
                detalles: detalles
            });
        } catch (error) {
            console.error('Error obteniendo detalle de venta:', error);
            res.status(500).json({ error: 'Error obteniendo detalle de venta' });
        }
    },

    async getSalesDashboard(req, res) {
    try {
        if (req.user.rol !== 'Administrador') {
            return res.status(403).json({ error: 'No autorizado' });
        }

        const pool = require('../config/database');
        
        // Ventas totales
        const [totalVentas] = await pool.execute(
            'SELECT COUNT(*) as total_ventas, SUM(total) as ingresos_totales FROM ventas'
        );

        // Total productos
        const [totalProductos] = await pool.execute(
            'SELECT COUNT(*) as total_productos FROM productos'
        );

        // Total clientes
        const [totalClientes] = await pool.execute(
            'SELECT COUNT(*) as total_clientes FROM usuarios'
        );

        // Ventas por mes
        const [ventasPorMes] = await pool.execute(
            `SELECT DATE_FORMAT(fecha, "%Y-%m") as mes, 
                    COUNT(*) as total_ventas, 
                    SUM(total) as ingresos
             FROM ventas 
             WHERE fecha >= DATE_SUB(CURDATE(), INTERVAL 6 MONTH)
             GROUP BY DATE_FORMAT(fecha, "%Y-%m")
             ORDER BY mes DESC`
        );

        // Productos más vendidos
        const [productosPopulares] = await pool.execute(
            `SELECT p.nombre_producto, SUM(dv.cantidad) as total_vendido
             FROM detalle_ventas dv
             JOIN productos p ON dv.id_producto = p.id_producto
             GROUP BY p.id_producto
             ORDER BY total_vendido DESC
             LIMIT 10`
        );

        res.json({
            resumen: {
                ...totalVentas[0],
                total_productos: totalProductos[0].total_productos,
                total_clientes: totalClientes[0].total_clientes
            },
            ventasPorMes: ventasPorMes,
            productosPopulares: productosPopulares
        });
    } catch (error) {
        console.error('Error obteniendo dashboard:', error);
        res.status(500).json({ error: 'Error obteniendo dashboard' });
    }
 }
}
module.exports = saleController;