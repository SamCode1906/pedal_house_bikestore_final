// products-data.js - Datos centralizados de productos
console.log('✅ products-data.js cargado');

const productosData = {
    // Bicicletas
    1: { nombre: 'CLIFF STAGE 3.0', precio: 3667000.00, imagen: './imgs/bicicletas/CLIFF STAGE 3.0.webp', categoria: 'Bicicletas' },
    2: { nombre: 'CLIFF ROCK 2.0 2024', precio: 2288000.00, imagen: './imgs/bicicletas/CLIFF ROCK 2.0.webp', categoria: 'Bicicletas' },
    3: { nombre: 'ROCKET 24 HD', precio: 1284000.00, imagen: './imgs/bicicletas/ROCKET 24 HD.webp', categoria: 'Bicicletas' },
    4: { nombre: 'REVEL E-BIKE', precio: 15540000.00, imagen: './imgs/bicicletas/REVEL E-BIKE.webp', categoria: 'Bicicletas' },
    5: { nombre: 'CLIFF CROSS', precio: 3843000.00, imagen: './imgs/bicicletas/cliff-cross.jpg', categoria: 'Bicicletas' },
    6: { nombre: 'CLIFF ROCK 2.0 2025', precio: 2271250.00, imagen: './imgs/bicicletas/cliff-rock-2025.jpg', categoria: 'Bicicletas' },
    7: { nombre: 'CLIFF ROCK 1.0', precio: 1946000.00, imagen: './imgs/bicicletas/cliff-rock-1.0.jpg', categoria: 'Bicicletas' },
    8: { nombre: 'TREK SLASH 9.7', precio: 16492500.00, imagen: './imgs/bicicletas/TREK SLASH 9.7.webp', categoria: 'Bicicletas' },
    9: { nombre: 'TREK SLR 9.8', precio: 20601000.00, imagen: './imgs/bicicletas/trek-slr-9.8.jpg', categoria: 'Bicicletas' },
    
    // Accesorios
    10: { nombre: 'GUANTES Giro Jag II', precio: 99000.00, imagen: './imgs/accesorios/GUANTE GIRO JAG II.jpg', categoria: 'Accesorios' },
    11: { nombre: 'GAFAS Tifosi Moab', precio: 295000.00, imagen: './imgs/accesorios/GAFAS TIFOSI MOAB LT.jpg', categoria: 'Accesorios' },
    12: { nombre: 'CALZADOS Cliff Ruta', precio: 269000.00, imagen: './imgs/accesorios/calzados-cliff.jpg', categoria: 'Accesorios' },
    13: { nombre: 'CASCO TREK VELOCIS', precio: 899000.00, imagen: './imgs/accesorios/CASCO TREK VELOCIS MIPS.jpg', categoria: 'Accesorios' },
    14: { nombre: 'BOTELLA PODIUM CHILL', precio: 69000.00, imagen: './imgs/accesorios/CARAMAÑOLA PODIUM CHILL 21 OZ BOTELLA.jpg', categoria: 'Accesorios' },
    15: { nombre: 'MOCHILA Thule Eco', precio: 379000.00, imagen: './imgs/accesorios/mochila-thule.jpg', categoria: 'Accesorios' },
    16: { nombre: 'CANDADO Ulac Prague', precio: 49000.00, imagen: './imgs/accesorios/candado-ulac.jpg', categoria: 'Accesorios' },
    17: { nombre: 'PORTABOTELLAS', precio: 25000.00, imagen: './imgs/accesorios/portabotellas.jpg', categoria: 'Accesorios' }
};

// Función para agregar producto usando el ID
function agregarProductoPorId(idProducto) {
    const producto = productosData[idProducto];
    if (producto) {
        return agregarAlCarrito(idProducto, producto.nombre, producto.precio, producto.imagen);
    } else {
        console.error('❌ Producto no encontrado ID:', idProducto);
        alert('Error: Producto no encontrado');
        return false;
    }
}

// Hacer disponible globalmente
window.productosData = productosData;
window.agregarProductoPorId = agregarProductoPorId;