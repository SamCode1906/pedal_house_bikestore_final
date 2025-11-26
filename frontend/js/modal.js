// modal.js - Sistema de modales CORREGIDO
console.log('✅ modal.js cargado - Versión mejorada');

function mostrarModal(titulo, mensaje, callback = null, textoBoton = "Cerrar") {
    console.log('📢 Mostrando modal:', titulo);
    
    // Crear modal si no existe
    let modal = document.getElementById('modal-alerta');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'modal-alerta';
        modal.className = 'modal-custom';
        modal.innerHTML = `
            <div class="modal-content-custom">
                <h2 id="modal-titulo"></h2>
                <div id="modal-mensaje"></div>
                <button id="modal-btn"></button>
            </div>
        `;
        document.body.appendChild(modal);
        
        // Agregar evento para cerrar al hacer clic fuera
        modal.addEventListener('click', function(e) {
            if (e.target === modal) {
                ocultarModal();
            }
        });
    }

    const tituloElement = document.getElementById('modal-titulo');
    const mensajeElement = document.getElementById('modal-mensaje');
    const botonElement = document.getElementById('modal-btn');

    // Configurar contenido
    tituloElement.textContent = titulo;
    mensajeElement.innerHTML = mensaje;
    botonElement.textContent = textoBoton;

    // Configurar botón
    botonElement.onclick = function() {
        ocultarModal();
        if (callback) {
            console.log('✅ Ejecutando callback del modal');
            callback();
        }
    };

    // Mostrar modal
    modal.style.display = 'flex';
    console.log('📢 Modal mostrado correctamente');
}

function ocultarModal() {
    const modal = document.getElementById('modal-alerta');
    if (modal) {
        modal.style.display = 'none';
    }
}

document.addEventListener('DOMContentLoaded', function() {
    console.log('✅ Modal system initialized');
    
    // Cerrar modal al hacer clic fuera
    const modal = document.getElementById('modal-alerta');
    if (modal) {
        modal.addEventListener('click', function(e) {
            if (e.target === modal) {
                ocultarModal();
            }
        });
    }
});

// Hacer funciones globales
window.mostrarModal = mostrarModal;
window.ocultarModal = ocultarModal;