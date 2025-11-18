const API_URL = 'https://fakestoreapi.com';
let todosLosProductos = []; // productos de la API

// --- 1. Selectores del DOM ---
// Pantalla de Login
const seccionLogin = document.getElementById('seccion-login');
const loginForm = document.getElementById('login-form');
const inputUsername = document.getElementById('username');
const inputPassword = document.getElementById('password');
const loginError = document.getElementById('login-error');

// Pantalla de Tienda
const seccionTienda = document.getElementById('seccion-tienda');
const catalogoProductos = document.getElementById('catalogo-productos');
const carritoContainer = document.getElementById('carrito-items-container');
const carritoTotal = document.getElementById('carrito-total-precio');

// --- 2. Lógica del Carrito (Objeto y Métodos) ---
const carrito = {
    items: [], 

    /**
     * Añade un producto al carrito.
     * Si el producto ya existe, aumenta su cantidad.
     * @param {number} productId - El ID del producto a añadir.
     */
    agregarItem: function(productId) {
    
        const itemExistente = this.items.find(item => item.id === productId);
        if (itemExistente) {
            itemExistente.cantidad++;
        } else {
            // Si no existe, buscamos el producto en nuestra lista global
            const productoAnadir = todosLosProductos.find(p => p.id === productId);
            if (productoAnadir) {
                this.items.push({ ...productoAnadir, cantidad: 1 });
            }
        }
        
        // Actualizamos la vista del carrito
        this.renderizarCarrito();
    },

    /**
     * Calcula el costo total de los items en el carrito.
     * @returns {number} - El costo total.
     */
    calcularTotal: function() {
        return this.items.reduce((total, item) => {
            return total + (item.price * item.cantidad);
        }, 0);
    },

   
    renderizarCarrito: function() {
        // Limpiamos el contenedor del carrito
        carritoContainer.innerHTML = '';

        if (this.items.length === 0) {
            carritoContainer.innerHTML = '<p>El carrito esta vacío.</p>';
        } else {
            this.items.forEach(item => {
                const itemHTML = `
                    <div class="carrito-item">
                        <img src="${item.image}" alt="${item.title}">
                        <div class="carrito-item-info">
                            <p>${item.title}</p>
                            <span>Cantidad: ${item.cantidad}</span>
                        </div>
                        <p class="carrito-item-precio">$${(item.price * item.cantidad).toFixed(2)}</p>
                    </div>
                `;
                carritoContainer.innerHTML += itemHTML;
            });
        }

        // Actualizamos el precio total
        carritoTotal.textContent = this.calcularTotal().toFixed(2);
    }
};

// --- 3. Lógica de Productos (Fetch y Render) ---

/**
 * Función para generar las descripciones personalizadas
 * (Requisito: "proporcionada por ti, diferente a la de la API")
 */
function generarDescripcionPersonalizada(categoria) {
    switch (categoria) {
        case "men's clothing":
            return "Ropa de primera calidad para hombres. Diseños modernos y materiales duraderos.";
        case "women's clothing":
            return "Descubre las últimas tendencias en moda femenina. Estilo y elegancia en cada prenda.";
        case "jewelery":
            return "Joyas exquisitas para realzar tu brillo. Piezas únicas para momentos especiales.";
        case "electronics":
            return "Tecnología de punta para tu día a día. Innovación y rendimiento garantizados.";
        default:
            return "Un producto excelente con la mejor calidad. ¡No te lo pierdas!";
    }
}

/**
 * Obtiene los productos de la API usando fetch.
 */
async function fetchProductos() {
    try {
        const respuesta = await fetch(`${API_URL}/products`);
        if (!respuesta.ok) {
            throw new Error(`Error HTTP: ${respuesta.status}`);
        }
        const productos = await respuesta.json();
        todosLosProductos = productos; // Guardamos globalmente
        renderizarProductos(productos);

    } catch (error) {
        console.error("Error al cargar los productos:", error);
        catalogoProductos.innerHTML = "<p>No se pudieron cargar los productos. Intenta de nuevo más tarde.</p>";
    }
}

/**
 * Renderiza las tarjetas de productos en el DOM.
 * @param {Array} productos - Arreglo de productos a mostrar.
 */
function renderizarProductos(productos) {
    catalogoProductos.innerHTML = ''; // Limpiamos el catálogo
    productos.forEach(producto => {
        // Generamos la descripción personalizada
        const descripcionPersonalizada = generarDescripcionPersonalizada(producto.category);

        const tarjetaHTML = `
            <div class="producto-card">
                <img src="${producto.image}" alt="${producto.title}">
                <div class="producto-info">
                    <h3>${producto.title}</h3>
                    <p class="precio">$${producto.price.toFixed(2)}</p>
                    <p class="desc-personalizada">${descripcionPersonalizada}</p>
                    <button class="btn-agregar" data-id="${producto.id}">Añadir al carrito</button>
                </div>
            </div>
        `;
        catalogoProductos.innerHTML += tarjetaHTML;
    });
}



/**
 * Maneja el envío del formulario de login.
 * @param {Event} e - Evento de submit.
 */
async function manejarLogin(e) {
    e.preventDefault();
    const username = inputUsername.value;
    const password = inputPassword.value;
    loginError.textContent = ''; // Limpiamos errores previos

    try {
        const respuesta = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                username: username,
                password: password
            })
        });

        if (!respuesta.ok) {
            throw new Error('Usuario o contraseña incorrectos.');
        }

        const data = await respuesta.json();
        
        localStorage.setItem('user_token', data.token);

        seccionLogin.style.display = 'none';
        seccionTienda.style.display = 'block';

        await fetchProductos();

    } catch (error) {
        console.error("Error de login:", error.message);
        loginError.textContent = error.message;
    }
}



function inicializar() {
  
    loginForm.addEventListener('submit', manejarLogin);

    //  "Añadir al carrito"
    catalogoProductos.addEventListener('click', (e) => {
        // Verificamos si el clic fue en un botón btn-agregar
        if (e.target && e.target.classList.contains('btn-agregar')) {
            // Obtenemos el ID del producto desde el atributo 'data-id'
            const productId = parseInt(e.target.dataset.id, 10);
            carrito.agregarItem(productId);
        }
    });

}

document.addEventListener('DOMContentLoaded', inicializar);