const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User } = require('../models');

const authController = {

    async getUsers(req, res) {
    try {
        console.log('👥 Solicitando lista de usuarios...');
        
        // Verificar que es administrador
        if (req.user.rol !== 'Administrador') {
            return res.status(403).json({ error: 'No autorizado' });
        }

        const pool = require('../config/database');
        
        const [users] = await pool.execute(
            'SELECT id_usuario, nombre, apellido, correo, telefono, rol, created_at FROM usuarios ORDER BY created_at DESC'
        );

        console.log(`✅ ${users.length} usuarios encontrados`);
        res.json(users);
    } catch (error) {
        console.error('❌ Error obteniendo usuarios:', error);
        res.status(500).json({ error: 'Error obteniendo usuarios' });
    }
},

    async register(req, res) {
        try {
            const { nombre, apellido, cedula, telefono, correo, contraseña } = req.body;

            // Verificar si el usuario ya existe
            const existingUser = await User.findByEmail(correo);
            if (existingUser) {
                return res.status(400).json({ error: 'El usuario ya existe' });
            }

            // Hash password
            const hashedPassword = await bcrypt.hash(contraseña, 10);

            // Crear usuario
            await User.create({ 
                nombre, 
                apellido, 
                cedula, 
                telefono, 
                correo, 
                contraseña: hashedPassword 
            });

            res.status(201).json({ message: 'Usuario registrado exitosamente' });
        } catch (error) {
            console.error('Error en registro:', error);
            res.status(500).json({ error: 'Error en el servidor' });
        }
    },

    async login(req, res) {
        try {
            const { correo, contraseña } = req.body;

            // Buscar usuario
            const user = await User.findByEmail(correo);
            if (!user) {
                return res.status(400).json({ error: 'Credenciales inválidas' });
            }

            // Verificar password
            const validPassword = await bcrypt.compare(contraseña, user.contraseña);
            if (!validPassword) {
                return res.status(400).json({ error: 'Credenciales inválidas' });
            }

            // Generar token
            const token = jwt.sign(
                { 
                    id: user.id_usuario, 
                    correo: user.correo,
                    rol: user.rol 
                },
                process.env.JWT_SECRET || 'fallback_secret',
                { expiresIn: '24h' }
            );

            res.json({
                token,
                user: {
                    id: user.id_usuario,
                    nombre: user.nombre,
                    apellido: user.apellido,
                    correo: user.correo,
                    rol: user.rol
                }
            });
        } catch (error) {
            console.error('Error en login:', error);
            res.status(500).json({ error: 'Error en el servidor' });
        }
    }
};

module.exports = authController;