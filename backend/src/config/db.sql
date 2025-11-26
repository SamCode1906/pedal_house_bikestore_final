create database bikestore_marlon;
use bikestore_marlon;

create table usuarios(
	id_usuario int primary key auto_increment,
    nombre varchar(50),
    apellido varchar(50),
	cedula varchar(20),
    telefono varchar(20),
    correo varchar(225),
	rol enum("Cliente", "Administrador") default "cliente",
    contraseña varchar(255)
);

create table productos(
	id_producto int primary key auto_increment,
    nombre_producto varchar(225),
	precio_producto DECIMAL(10,2),
    descripcion_producto varchar(225),
	imagen_producto varchar(255),
    nombre_categoria enum("Bicicletas", "Accesorios", "Repuestos"),
    entradas int,
    salidas int default 0,
	stock INT AS (entradas - salidas) VIRTUAL
    );

create table ventas(
	id_venta int primary key auto_increment,
    id_cliente int, 
    fecha date,
    direccion varchar(255),
    metodo_pago enum("Efectivo", "Tarjeta"),
	total Decimal(18),
    foreign key(id_cliente) references usuarios(id_usuario)
);

create table detalle_ventas(
	id_detalle_venta int primary key auto_increment,
    id_venta int,
    id_producto int,
    foreign key(id_venta) references ventas(id_venta), 
    foreign key(id_producto) references productos(id_producto),
    cantidad int,
	precio_unitario Decimal (18)
);

-- Parte 2: Insertar bicicletas
INSERT INTO productos (nombre_producto, precio_producto, descripcion_producto, imagen_producto, nombre_categoria, entradas) VALUES
('CLIFF STAGE 3.0', 3667000.00, 'Bicicleta de montaña profesional', './imgs/bicicletas/CLIFF STAGE 3.0.webp', 'Bicicletas', 10),
('CLIFF ROCK 2.0 2024', 2288000.00, 'Bicicleta todo terreno 2024', './imgs/bicicletas/CLIFF ROCK 2.0.webp', 'Bicicletas', 8),
('ROCKET 24 HD', 1284000.00, 'Bicicleta para niños', './imgs/bicicletas/ROCKET 24 HD.webp', 'Bicicletas', 15);

INSERT INTO productos (nombre_producto, precio_producto, descripcion_producto, imagen_producto, nombre_categoria, entradas) VALUES
('REVEL E-BIKE', 15540000.00, 'Bicicleta eléctrica premium', './imgs/bicicletas/REVEL E-BIKE.webp', 'Bicicletas', 5),
('CLIFF CROSS', 3843000.00, 'Bicicleta cross profesional', './imgs/bicicletas/cliff-cross.jpg', 'Bicicletas', 7),
('CLIFF ROCK 2.0 2025', 2271250.00, 'Bicicleta todo terreno 2025', './imgs/bicicletas/cliff-rock-2025.jpg', 'Bicicletas', 6);

-- Parte 4: Insertar resto de bicicletas
INSERT INTO productos (nombre_producto, precio_producto, descripcion_producto, imagen_producto, nombre_categoria, entradas) VALUES
('CLIFF ROCK 1.0', 1946000.00, 'Bicicleta entry level', './imgs/bicicletas/cliff-rock-1.0.jpg', 'Bicicletas', 12),
('TREK SLASH 9.7', 16492500.00, 'Bicicleta de alta gama', './imgs/bicicletas/TREK SLASH 9.7.webp', 'Bicicletas', 3),
('TREK SLR 9.8', 20601000.00, 'Bicicleta profesional SLR', './imgs/bicicletas/trek-slr-9.8.jpg', 'Bicicletas', 2);

-- Parte 5: Insertar accesorios
INSERT INTO productos (nombre_producto, precio_producto, descripcion_producto, imagen_producto, nombre_categoria, entradas) VALUES
('GUANTES Giro Jag II', 99000.00, 'Guantes profesionales para ciclismo', './imgs/accesorios/GUANTE GIRO JAG II.jpg', 'Accesorios', 50),
('GAFAS Tifosi Moab', 295000.00, 'Gafas deportivas de alta calidad', './imgs/accesorios/GAFAS TIFOSI MOAB LT.jpg', 'Accesorios', 30),
('CALZADOS Cliff Ruta', 269000.00, 'Calzados especializados para ruta', './imgs/accesorios/calzados-cliff.jpg', 'Accesorios', 25),
('CASCO TREK VELOCIS', 899000.00, 'Casco de seguridad profesional', './imgs/accesorios/CASCO TREK VELOCIS MIPS.jpg', 'Accesorios', 20),
('BOTELLA PODIUM CHILL', 69000.00, 'Botella para hidratación', './imgs/accesorios/CARAMAÑOLA PODIUM CHILL 21 OZ BOTELLA.jpg', 'Accesorios', 40),
('MOCHILA Thule Eco', 379000.00, 'Mochila especial para ciclismo', './imgs/accesorios/mochila-thule.jpg', 'Accesorios', 15),
('CANDADO Ulac Prague', 49000.00, 'Candado de seguridad U-lock', './imgs/accesorios/candado-ulac.jpg', 'Accesorios', 35),
('PORTABOTELLAS', 25000.00, 'Portabotellas universal', './imgs/accesorios/portabotellas.jpg', 'Accesorios', 60);

SELECT id_producto, nombre_producto, precio_producto, nombre_categoria FROM productos ORDER BY id_producto;

USE bikestore_marlon;
SELECT * FROM usuarios;

-- Ver todo el detalle de una venta específica
SELECT 
    v.id_venta,
    v.fecha,
    u.nombre as cliente,
    p.nombre_producto as producto,
    dv.cantidad,
    dv.precio_unitario,
    (dv.cantidad * dv.precio_unitario) as subtotal,
    v.total
FROM ventas v
JOIN usuarios u ON v.id_cliente = u.id_usuario
JOIN detalle_ventas dv ON v.id_venta = dv.id_venta
JOIN productos p ON dv.id_producto = p.id_producto
ORDER BY v.id_venta DESC;