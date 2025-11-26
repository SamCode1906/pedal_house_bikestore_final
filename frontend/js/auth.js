// auth.js - Sistema real de autenticación
const API_URL = 'http://localhost:3000/api';

console.log('✅ auth.js cargado');

let usuario = JSON.parse(localStorage.getItem('user')) || null;

async function login(email, password) {
    try {
        const response = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ correo: email, contraseña: password })
        });

        const data = await response.json();

        if (response.ok) {
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            usuario = data.user;
            actualizarNavbar();
            // ✅ CAMBIADO: usar mostrarModal en lugar de mostrarNotificacion
            mostrarModal('Éxito', '✅ ¡Sesión iniciada correctamente!');
            return true;
        } else {
            // ✅ CAMBIADO
            mostrarModal('Error', '❌ ' + data.error);
            return false;
        }
    } catch (error) {
        // ✅ CAMBIADO
        mostrarModal('Error', '❌ Error de conexión con el servidor');
        return false;
    }
}

async function registrar(userData) {
    try {
        const response = await fetch(`${API_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(userData)
        });

        const data = await response.json();

        if (response.ok) {
            // ✅ CAMBIADO
            mostrarModal('Éxito', '✅ ¡Cuenta creada exitosamente! Ahora puedes iniciar sesión.');
            return true;
        } else {
            // ✅ CAMBIADO
            mostrarModal('Error', '❌ ' + data.error);
            return false;
        }
    } catch (error) {
        // ✅ CAMBIADO
        mostrarModal('Error', '❌ Error de conexión con el servidor');
        return false;
    }
}

function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    usuario = null;
    actualizarNavbar();
    // ✅ CAMBIADO
    mostrarModal('Sesión Cerrada', '👋 Has cerrado sesión correctamente');
}

// Hacer funciones globales
window.login = login;
window.registrar = registrar;
window.logout = logout;