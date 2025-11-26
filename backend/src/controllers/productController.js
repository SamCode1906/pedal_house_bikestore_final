// controllers/productController.js
const pool = require('../config/database');

const productController = {
    // GET /api/products - Obtener todos los productos
    async getProducts(req, res) {
        try {
            console.log('📦 Obteniendo todos los productos...');
            
            const [products] = await pool.execute(
                `SELECT * FROM productos ORDER BY id_producto DESC`
            );

            console.log(`✅ ${products.length} productos encontrados`);
            res.json(products);
        } catch (error) {
            console.error('❌ Error obteniendo productos:', error);
            res.status(500).json({ error: 'Error obteniendo productos' });
        }
    },

    // GET /api/products/:id - Obtener producto por ID
    async getProductById(req, res) {
        try {
            const { id } = req.params;
            console.log('📦 Obteniendo producto ID:', id);
            
            const [products] = await pool.execute(
                'SELECT * FROM productos WHERE id_producto = ?',
                [id]
            );

            if (products.length === 0) {
                return res.status(404).json({ error: 'Producto no encontrado' });
            }

            res.json(products[0]);
        } catch (error) {
            console.error('❌ Error obteniendo producto:', error);
            res.status(500).json({ error: 'Error obteniendo producto' });
        }
    },

    // POST /api/products - Crear nuevo producto
    async createProduct(req, res) {
        try {
            console.log('🆕 Creando nuevo producto...');
            console.log('📦 Datos recibidos:', req.body);
            
            const { 
                nombre_producto, 
                precio_producto, 
                descripcion_producto, 
                imagen_producto, 
                nombre_categoria, 
                entradas 
            } = req.body;

            // Validaciones
            if (!nombre_producto || !precio_producto || !nombre_categoria) {
                return res.status(400).json({ error: 'Nombre, precio y categoría son requeridos' });
            }

            const [result] = await pool.execute(
                `INSERT INTO productos 
                 (nombre_producto, precio_producto, descripcion_producto, imagen_producto, nombre_categoria, entradas) 
                 VALUES (?, ?, ?, ?, ?, ?)`,
                [nombre_producto, precio_producto, descripcion_producto, imagen_producto, nombre_categoria, entradas || 0]
            );

            console.log('✅ Producto creado con ID:', result.insertId);
            
            res.status(201).json({ 
                message: 'Producto creado exitosamente',
                id_producto: result.insertId
            });
        } catch (error) {
            console.error('❌ Error creando producto:', error);
            res.status(500).json({ error: 'Error creando producto: ' + error.message });
        }
    },

    // PUT /api/products/:id - Actualizar producto
    async updateProduct(req, res) {
        try {
            const { id } = req.params;
            console.log('✏️ Actualizando producto ID:', id);
            console.log('📦 Datos recibidos:', req.body);
            
            const { 
                nombre_producto, 
                precio_producto, 
                descripcion_producto, 
                imagen_producto, 
                nombre_categoria, 
                entradas 
            } = req.body;

            // Verificar que el producto existe
            const [existing] = await pool.execute(
                'SELECT id_producto FROM productos WHERE id_producto = ?',
                [id]
            );

            if (existing.length === 0) {
                return res.status(404).json({ error: 'Producto no encontrado' });
            }

            // Actualizar producto
            const [result] = await pool.execute(
                `UPDATE productos 
                 SET nombre_producto = ?, precio_producto = ?, descripcion_producto = ?, 
                     imagen_producto = ?, nombre_categoria = ?, entradas = ?
                 WHERE id_producto = ?`,
                [nombre_producto, precio_producto, descripcion_producto, imagen_producto, nombre_categoria, entradas, id]
            );

            console.log('✅ Producto actualizado');
            
            res.json({ 
                message: 'Producto actualizado exitosamente'
            });
        } catch (error) {
            console.error('❌ Error actualizando producto:', error);
            res.status(500).json({ error: 'Error actualizando producto: ' + error.message });
        }
    },

    // DELETE /api/products/:id - Eliminar producto
    async deleteProduct(req, res) {
        try {
            const { id } = req.params;
            console.log('🗑️ Eliminando producto ID:', id);
            
            // Verificar que el producto existe
            const [existing] = await pool.execute(
                'SELECT id_producto FROM productos WHERE id_producto = ?',
                [id]
            );

            if (existing.length === 0) {
                return res.status(404).json({ error: 'Producto no encontrado' });
            }

            // Verificar si el producto tiene ventas asociadas
            const [ventas] = await pool.execute(
                'SELECT id_detalle_venta FROM detalle_ventas WHERE id_producto = ?',
                [id]
            );

            if (ventas.length > 0) {
                return res.status(400).json({ 
                    error: 'No se puede eliminar el producto porque tiene ventas asociadas' 
                });
            }

            // Eliminar producto
            await pool.execute(
                'DELETE FROM productos WHERE id_producto = ?',
                [id]
            );

            console.log('✅ Producto eliminado');
            
            res.json({ 
                message: 'Producto eliminado exitosamente'
            });
        } catch (error) {
            console.error('❌ Error eliminando producto:', error);
            res.status(500).json({ error: 'Error eliminando producto: ' + error.message });
        }
    }
};

module.exports = productController;