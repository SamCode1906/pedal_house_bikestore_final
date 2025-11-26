const pool = require('./../config/database');

// Modelo de Usuarios (según tu tabla usuarios)
const User = {
    async create(userData) {
        const { nombre, apellido, cedula, telefono, correo, contraseña } = userData;
        const [result] = await pool.execute(
            'INSERT INTO usuarios (nombre, apellido, cedula, telefono, correo, contraseña) VALUES (?, ?, ?, ?, ?, ?)',
            [nombre, apellido, cedula, telefono, correo, contraseña]
        );
        return result;
    },

    async findByEmail(correo) {
        const [rows] = await pool.execute(
            'SELECT * FROM usuarios WHERE correo = ?',
            [correo]
        );
        return rows[0];
    },

    async findById(id) {
        const [rows] = await pool.execute(
            'SELECT id_usuario, nombre, apellido, correo, rol FROM usuarios WHERE id_usuario = ?',
            [id]
        );
        return rows[0];
    }
};

// Modelo de Productos (según tu tabla productos)
const Product = {
    async findAll(categoria = null) {
        let query = 'SELECT * FROM productos';
        let params = [];
        
        if (categoria) {
            query += ' WHERE nombre_categoria = ?';
            params.push(categoria);
        }
        
        const [rows] = await pool.execute(query, params);
        return rows;
    },

    async findById(id) {
        const [rows] = await pool.execute(
            'SELECT * FROM productos WHERE id_producto = ?',
            [id]
        );
        return rows[0];
    },

    async updateStock(id, cantidad) {
        const [result] = await pool.execute(
            'UPDATE productos SET salidas = salidas + ? WHERE id_producto = ?',
            [cantidad, id]
        );
        return result;
    }
};

// Modelo de Ventas (según tu tabla ventas)
const Sale = {
    async create(saleData) {
        console.log('💾 Sale.create - Datos recibidos:', saleData);
        
        const { id_cliente, direccion, metodo_pago, total, items } = saleData;
        
        // ✅ VALIDACIÓN EN EL MODELO TAMBIÉN
        if (!id_cliente || !direccion || !metodo_pago || !total || !items) {
            throw new Error('Datos incompletos para crear la venta');
        }

        const connection = await pool.getConnection();
        try {
            console.log('🔗 Obteniendo conexión de BD...');
            await connection.beginTransaction();

            // 1. Crear la venta principal
            console.log('📝 Insertando venta principal...');
            console.log('📊 Datos venta:', { id_cliente, direccion, metodo_pago, total });
            
            const [saleResult] = await connection.execute(
                'INSERT INTO ventas (id_cliente, fecha, direccion, metodo_pago, total) VALUES (?, CURDATE(), ?, ?, ?)',
                [
                    parseInt(id_cliente), 
                    direccion.toString().trim(), 
                    metodo_pago.toString(), 
                    parseFloat(total)
                ]
            );

            const ventaId = saleResult.insertId;
            console.log('✅ Venta principal creada. ID:', ventaId);

            // 2. Crear detalles de venta y actualizar stock
            console.log('📦 Insertando detalles de venta...');
            for (const item of items) {
                console.log('🛒 Procesando detalle:', item);
                
                // ✅ VALIDAR CADA DETALLE
                if (!item.id_producto || !item.cantidad || !item.precio_unitario) {
                    throw new Error(`Datos incompletos en detalle: ${JSON.stringify(item)}`);
                }

                // Insertar detalle de venta
                await connection.execute(
                    'INSERT INTO detalle_ventas (id_venta, id_producto, cantidad, precio_unitario) VALUES (?, ?, ?, ?)',
                    [
                        parseInt(ventaId),
                        parseInt(item.id_producto),
                        parseInt(item.cantidad),
                        parseFloat(item.precio_unitario)
                    ]
                );

                console.log('📊 Actualizando stock producto:', item.id_producto);
                // Actualizar stock
                await connection.execute(
                    'UPDATE productos SET salidas = salidas + ? WHERE id_producto = ?',
                    [
                        parseInt(item.cantidad),
                        parseInt(item.id_producto)
                    ]
                );
                
                console.log('✅ Detalle procesado');
            }

            await connection.commit();
            console.log('✅ Transacción completada');
            return ventaId;

        } catch (error) {
            console.error('❌ ERROR en transacción:', error);
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
            console.log('🔓 Conexión liberada');
        }
    }
};

module.exports = { User, Product, Sale };