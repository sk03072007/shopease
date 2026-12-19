
// ======================================
// SHOP EASE - E-COMMERCE MARKETPLACE
// ======================================

// PRODUCT DATABASE (DEMO)


// ======================================
// SHOP EASE - BACKEND PRODUCT DATABASE
// ======================================

let products = [];

const API_URL = "/api/products";

// FETCH PRODUCTS FROM BACKEND

async function fetchProducts() {
    const container = document.getElementById("product-list");

    container.innerHTML = "<p>Loading products...</p>";

    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Failed to fetch products");
        }

        const data = await response.json();

        if (!data.success || !Array.isArray(data.products)) {
            throw new Error("Invalid product data");
        }

        products = data.products.map(product => ({
            ...product,
            category: product.category || "Electronics",
            oldPrice: product.oldPrice || product.price,
            rating: product.rating || 4.2,
            image: product.image || "https://placehold.co/500x400?text=ShopEase",
            description: product.description || "Explore this product at ShopEase."
        }));

        displayProducts();

    } catch (error) {
        console.error("Product API Error:", error);

        container.innerHTML =
            "<p>Unable to load products. Please check your backend server.</p>";
    }
}



// ======================================
// LOCAL STORAGE
// ======================================

function loadData(key, fallback) {
    try {
        const data = JSON.parse(localStorage.getItem(key));
        return data ?? fallback;
    } catch {
        return fallback;
    }
}

let cart = loadData("cart", []);
let wishlist = loadData("wishlist", []);
let users = loadData("users", []);
let currentUser = loadData("currentUser", null);

let currentCategory = "all";
let currentSearch = "";
let currentSort = "default";


// ======================================
// ICON REFRESH
// ======================================

function refreshIcons() {
    if (window.lucide) {
        lucide.createIcons();
    }
}


// ======================================
// DISPLAY PRODUCTS
// ======================================

function displayProducts() {

    const container = document.getElementById("product-list");
    

    let filteredProducts = products.filter(product => {

        const categoryMatch =
            currentCategory === "all" ||
            product.category === currentCategory;

        const searchMatch =
            product.name.toLowerCase().includes(currentSearch) ||
            product.category.toLowerCase().includes(currentSearch) ||
            product.description.toLowerCase().includes(currentSearch);

        return categoryMatch && searchMatch;
    });

    if (currentSort === "low") {
        filteredProducts.sort((a, b) => a.price - b.price);
    }

    if (currentSort === "high") {
        filteredProducts.sort((a, b) => b.price - a.price);
    }

    if (currentSort === "rating") {
        filteredProducts.sort((a, b) => b.rating - a.rating);
    }

    document.getElementById("no-products").hidden =
        filteredProducts.length !== 0;

    container.innerHTML = filteredProducts.map(product => {

        const discount = product.oldPrice > product.price
    ? Math.round((1 - product.price / product.oldPrice) * 100)
    : 0;

        const liked = wishlist.includes(product.id);

        return `
            <div class="product-card">

                <div class="product-image">

                    <img src="${product.image}"
     alt="${product.name}"
     loading="lazy"
     onerror="this.onerror=null;this.src='https://placehold.co/500x500?text=ShopEase'">

                    ${discount ? `<span class="discount">${discount}% OFF</span>` : ""}

                    <button class="wishlist-icon ${liked ? "active" : ""}"
                        onclick="toggleWishlist(${product.id})"
                        aria-label="Toggle wishlist">

                        <i data-lucide="heart"
                           ${liked ? 'fill="#e53962"' : ""}></i>

                    </button>

                </div>

                <h3>${product.name}</h3>

                <p class="price">
                    ₹${product.price.toLocaleString("en-IN")}

                    <span class="old-price">
                        ₹${product.oldPrice.toLocaleString("en-IN")}
                    </span>
                </p>

                <span class="rating">
                    ★ ${product.rating}
                </span>

                <p class="delivery">
                    <i data-lucide="truck"></i>
${product.delivery || "Free Delivery"}
                </p>

                <div class="product-buttons">

                    <button class="view-btn"
                        onclick="showProduct(${product.id})">
                        View Details
                    </button>

                    <button class="add-btn"
                        onclick="addToCart(${product.id})">
                        Add to Cart
                    </button>

                </div>

            </div>
        `;
    }).join("");

    refreshIcons();
}


// ======================================
// SEARCH PRODUCTS
// ======================================

function searchProducts() {

    currentSearch = document.getElementById("search-input")
        .value.trim().toLowerCase();

    const selectedCategory =
        document.getElementById("search-category").value;

    currentCategory = selectedCategory;

    displayProducts();

    document.getElementById("products").scrollIntoView({
        behavior: "smooth"
    });
}


// Live Search

document.getElementById("search-input").addEventListener("input", function() {

    currentSearch = this.value.trim().toLowerCase();

    currentCategory =
        document.getElementById("search-category").value;

    displayProducts();

});


// Enter Key Search

document.getElementById("search-input").addEventListener("keydown", function(e) {
    if (e.key === "Enter") {
        searchProducts();
    }
});


// ======================================
// CATEGORY FILTER
// ======================================

function filterCategory(category) {

    currentCategory = category;
    currentSearch = "";

    document.getElementById("search-input").value = "";
    document.getElementById("search-category").value = "all";

    displayProducts();

    document.getElementById("products").scrollIntoView({
        behavior: "smooth"
    });
}


// ======================================
// SORT PRODUCTS
// ======================================

function sortProducts() {

    currentSort = document.getElementById("sort-products").value;

    displayProducts();
}


// ======================================
// PRODUCT DETAILS
// ======================================

function showProduct(id) {

    const product = products.find(p => p.id === id);

    if (!product) return;

    document.getElementById("product-details").innerHTML = `

        <img src="${product.image}" alt="${product.name}">

        <h2>${product.name}</h2>

        <p class="rating">★ ${product.rating} Rating</p>

        <h2>₹${product.price.toLocaleString("en-IN")}</h2>

        <p>
            <del>₹${product.oldPrice.toLocaleString("en-IN")}</del>
        </p>

        <p>${product.description}</p>

        <p>Category: ${product.category}</p>

        <button class="primary-btn"
            onclick="addToCart(${product.id})">

            Add to Cart

        </button>

    `;

    openModal("product-modal");
}


// ======================================
// SHOPPING CART
// ======================================

function saveCart() {

    localStorage.setItem("cart", JSON.stringify(cart));

    updateCartCount();
}


function addToCart(id) {

    const product = products.find(p => p.id === id);

    if (!product) return;

    const item = cart.find(p => p.id === id);

    if (item) {
        item.quantity++;
    } else {
        cart.push({
            id: id,
            quantity: 1
        });
    }

    saveCart();

    showToast(product.name + " added to cart!");
}

function showToast(message) {
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.innerText = message;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 2200);
}


function updateCartCount() {

    const count = cart.reduce(
        (total, item) => total + item.quantity, 0
    );

    document.getElementById("cart-count").innerText = count;
}


// ======================================
// DISPLAY CART
// ======================================

function showCart() {

    const container = document.getElementById("cart-items");

    let total = 0;

    if (cart.length === 0) {

        container.innerHTML = "<p>Your shopping cart is empty!</p>";

    } else {

        container.innerHTML = cart.map(item => {

            const product = products.find(p => p.id === item.id);

            if (!product) return "";

            const subtotal = product.price * item.quantity;

            total += subtotal;

            return `

                <div class="cart-row">

                    <span>${product.name}</span>

                    <b>₹${subtotal.toLocaleString("en-IN")}</b>

                    <button onclick="changeQuantity(${item.id}, -1)">−</button>

                    <span>${item.quantity}</span>

                    <button onclick="changeQuantity(${item.id}, 1)">+</button>

                    <button onclick="removeItem(${item.id})">
                        Remove
                    </button>

                </div>

            `;

        }).join("");

    }

    document.getElementById("cart-total").innerText =
        "Total: ₹" + total.toLocaleString("en-IN");

    openModal("cart-modal");
}


function changeQuantity(id, amount) {

    const item = cart.find(p => p.id === id);

    if (!item) return;

    item.quantity += amount;

    if (item.quantity <= 0) {
        cart = cart.filter(p => p.id !== id);
    }

    saveCart();

    showCart();
}


function removeItem(id) {

    cart = cart.filter(p => p.id !== id);

    saveCart();

    showCart();
}


// ======================================
// WISHLIST
// ======================================

function saveWishlist() {

    localStorage.setItem("wishlist", JSON.stringify(wishlist));

}


function toggleWishlist(id) {

    if (wishlist.includes(id)) {

        wishlist = wishlist.filter(item => item !== id);

    } else {

        wishlist.push(id);

    }

    saveWishlist();

    displayProducts();

}


function showWishlist() {

    const container = document.getElementById("wishlist-items");

    if (wishlist.length === 0) {

        container.innerHTML = "<p>Your wishlist is empty!</p>";

    } else {

        container.innerHTML = wishlist.map(id => {

            const product = products.find(p => p.id === id);

            if (!product) return "";

            return `

                <div class="cart-row">

                    <span>${product.name}</span>

                    <b>₹${product.price.toLocaleString("en-IN")}</b>

                    <button onclick="addToCart(${id})">
                        Add to Cart
                    </button>

                    <button onclick="toggleWishlist(${id});showWishlist()">
                        Remove
                    </button>

                </div>

            `;

        }).join("");

    }

    openModal("wishlist-modal");
}


// ======================================
// USER REGISTRATION
// ======================================

// ======================================
// USER REGISTRATION (BACKEND)
// ======================================

async function register() {

    const name = document.getElementById("reg-name").value.trim();

    const email = document.getElementById("reg-email")
        .value.trim().toLowerCase();

    const password = document.getElementById("reg-password").value;

    if (!name || !email || !password) {
        alert("Please fill all fields!");
        return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        alert("Enter a valid email address!");
        return;
    }

    if (password.length < 6) {
        alert("Password must contain at least 6 characters!");
        return;
    }

    try {
        const res = await fetch("/api/auth/register", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, email, password })
        });

        const data = await res.json();

        if (!res.ok) {
            alert(data.message);
            return;
        }

        alert("Registration successful! Please login.");

        closeModal("register-modal");

        showLogin();

    } catch (error) {
        console.error(error);
        alert("Cannot reach the server. Is it running?");
    }
}


// ======================================
// USER LOGIN (BACKEND)
// ======================================

async function login() {

    const email = document.getElementById("login-email")
        .value.trim().toLowerCase();

    const password = document.getElementById("login-password").value;

    try {
        const res = await fetch("/api/auth/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password })
        });

        const data = await res.json();

        if (!res.ok) {
            alert(data.message);
            return;
        }

        currentUser = data.user;

        localStorage.setItem("currentUser", JSON.stringify(currentUser));
        localStorage.setItem("token", data.token);

        updateAuthUI();

        alert("Welcome " + currentUser.name + "!");

        closeModal("login-modal");

    } catch (error) {
        console.error(error);
        alert("Cannot reach the server. Is it running?");
    }
}

// ======================================
// CHECKOUT / ORDERS (BACKEND)
// ======================================

function checkout() {

    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }

    if (!currentUser) {
        alert("Please login before placing an order.");
        closeModal("cart-modal");
        showLogin();
        return;
    }

    closeModal("cart-modal");
    openModal("checkout-modal");
}


async function placeOrder() {

    const shipping = {
        name: document.getElementById("ship-name").value.trim(),
        phone: document.getElementById("ship-phone").value.trim(),
        address: document.getElementById("ship-address").value.trim(),
        city: document.getElementById("ship-city").value.trim(),
        pincode: document.getElementById("ship-pincode").value.trim()
    };

    const items = cart.map(item => ({ id: item.id, quantity: item.quantity }));

    try {
        const res = await fetch("/api/orders", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + localStorage.getItem("token")
            },
            body: JSON.stringify({ items, shipping })
        });

        const data = await res.json();

        if (res.status === 401) {
            alert(data.message);
            logout();
            closeModal("checkout-modal");
            showLogin();
            return;
        }

        if (!res.ok) {
            alert(data.message);
            return;
        }

        cart = [];
        saveCart();

        closeModal("checkout-modal");

        alert(
            "Order placed successfully!\n" +
            "Total: ₹" + data.order.total.toLocaleString("en-IN")
        );

    } catch (error) {
        console.error(error);
        alert("Cannot reach the server. Is it running?");
    }
}


async function showOrders() {

    if (!currentUser) {
        alert("Please login to see your orders.");
        showLogin();
        return;
    }

    const container = document.getElementById("orders-list");

    container.innerHTML = "<p>Loading orders...</p>";

    openModal("orders-modal");

    try {
        const res = await fetch("/api/orders/my", {
            headers: { "Authorization": "Bearer " + localStorage.getItem("token") }
        });

        const data = await res.json();

        if (!res.ok) {
            container.innerHTML = "<p>" + data.message + "</p>";
            return;
        }

        if (data.orders.length === 0) {
            container.innerHTML = "<p>You have no orders yet.</p>";
            return;
        }

        container.innerHTML = data.orders.map(order => `
            <div class="cart-row" style="display:block; text-align:left;">
                <b>${new Date(order.createdAt).toLocaleString("en-IN")}</b>
                <span style="float:right;">${order.status}</span>
                <p>${order.items.map(i => i.name + " × " + i.quantity).join(", ")}</p>
                <p><b>Total: ₹${order.total.toLocaleString("en-IN")}</b></p>
            </div>
        `).join("");

    } catch (error) {
        container.innerHTML = "<p>Cannot reach the server.</p>";
    }
}


// ======================================
// MODAL FUNCTIONS
// ======================================

function openModal(id) {

    document.getElementById(id).style.display = "flex";

    refreshIcons();

}


function closeModal(id) {

    document.getElementById(id).style.display = "none";

}


function updateAuthUI() {
    document.getElementById("login-label").innerText =
        currentUser ? currentUser.name.split(" ")[0] : "Login";
}

function logout() {
    currentUser = null;
    localStorage.removeItem("currentUser");
    localStorage.removeItem("token");
    updateAuthUI();
}

function showLogin() {
    if (currentUser) {
        if (confirm("Logout " + currentUser.name + "?")) logout();
        return;
    }
    closeModal("register-modal");
    openModal("login-modal");
}


function showRegister() {

    closeModal("login-modal");

    openModal("register-modal");

}


// Close modal when clicking outside

window.addEventListener("click", function(event) {

    if (event.target.classList.contains("modal")) {

        event.target.style.display = "none";

    }

});


// ======================================
// INITIALIZE WEBSITE
// ======================================

fetchProducts();
updateCartCount();
updateAuthUI();
refreshIcons();
