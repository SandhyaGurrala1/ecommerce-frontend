// Backend API
const API_URL = "http://localhost:8080/products";

let allProducts = [];

// Load products from backend
async function loadProducts() {
    const res = await fetch(API_URL);
    allProducts = await res.json();
    displayProducts(allProducts);
}

// Display products
function displayProducts(list) {
    const container = document.getElementById("products");
    container.innerHTML = "";

    list.forEach(product => {
        const card = document.createElement("div");
        card.classList.add("product-card");

        card.innerHTML = `
            <img src="https://via.placeholder.com/150?text=${product.name}">
            <h3>${product.name}</h3>
            <p>₹${product.price}</p>

            <div class="btn-row">
                <button class="view-btn" onclick="viewProduct(${product.id})">View</button>
                <button class="add-btn" onclick="addToCart(${product.id}, '${product.name}', ${product.price})">Add</button>
            </div>
        `;

        container.appendChild(card);
    });
}

// Filter by category
function filterProducts(category) {
    if (category === "all") {
        displayProducts(allProducts);
    } else {
        const filtered = allProducts.filter(p => p.category?.toLowerCase() === category);
        displayProducts(filtered);
    }
}

// Search filter
document.getElementById("searchInput").addEventListener("input", function () {
    const text = this.value.toLowerCase();
    const filtered = allProducts.filter(p => p.name.toLowerCase().includes(text));
    displayProducts(filtered);
});

// View product (redirect)
function viewProduct(id) {
    window.location.href = `product.html?id=${id}`;
}

// Add to cart
function addToCart(id, name, price) {
    let cart = JSON.parse(localStorage.getItem("cart")) || [];
    cart.push({ id, name, price });
    localStorage.setItem("cart", JSON.stringify(cart));
    alert(`${name} added to cart`);
}

loadProducts();
