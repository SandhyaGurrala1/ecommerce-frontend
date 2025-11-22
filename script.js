/* script.js - single file powering index, product and cart pages */

/* ====== SAMPLE PRODUCTS ======
   You can add more product objects here.
   Keep `id` unique strings (p1, p2...).
*/
const PRODUCTS = [
  { id: "p1", title: "Red Shirt", category: "Men", price: 499, image: "https://via.placeholder.com/300x200?text=Red+Shirt", description: "Comfortable red shirt." },
  { id: "p2", title: "Blue Jeans", category: "Men", price: 899, image: "https://via.placeholder.com/300x200?text=Blue+Jeans", description: "Stylish denim jeans." },
  { id: "p3", title: "Sneakers", category: "Men", price: 1299, image: "https://via.placeholder.com/300x200?text=Sneakers", description: "Running sneakers." },
  { id: "p4", title: "Smart Watch", category: "Electronics", price: 1999, image: "https://via.placeholder.com/300x200?text=Smart+Watch", description: "Smart watch with features." },
  { id: "p5", title: "Handbag", category: "Women", price: 1499, image: "https://via.placeholder.com/300x200?text=Handbag", description: "Trendy handbag." },
  { id: "p6", title: "Lipstick", category: "Beauty", price: 299, image: "https://via.placeholder.com/300x200?text=Lipstick", description: "Matte lipstick." },
  { id: "p7", title: "Yoga Mat", category: "Sports", price: 799, image: "https://via.placeholder.com/300x200?text=Yoga+Mat", description: "Non-slip yoga mat." }
];

/* ====== CART STATE ======
   cart = { productId: qty, ... }
*/
let cart = {};
const CART_KEY = "myshop_cart_v1";

/* ====== UTILS ====== */
function formatINR(n) { return "₹" + Number(n).toLocaleString("en-IN"); }
function saveCart() { localStorage.setItem(CART_KEY, JSON.stringify(cart)); }
function loadCart() {
  const raw = localStorage.getItem(CART_KEY);
  if (raw) {
    try { cart = JSON.parse(raw) || {}; } catch (e) { cart = {}; }
  } else cart = {};
}

/* ====== PAGE DETECTION ====== */
const path = window.location.pathname;
const page = path.substring(path.lastIndexOf("/") + 1) || "index.html";

/* ====== INDEX.HTML FUNCTIONS ====== */
function renderCategoriesInto(headerId = null) {
  // get unique categories + "All"
  const cats = ["All", ...Array.from(new Set(PRODUCTS.map(p => p.category)))];
  const catContainer = document.querySelector(".nav-cats");
  if (!catContainer) return;
  catContainer.innerHTML = cats.map(c => `<button class="cat-btn" data-cat="${c}">${c}</button>`).join(" ");
}

function renderProductsGrid(list = PRODUCTS) {
  const grid = document.querySelector(".product-grid");
  if (!grid) return;
  grid.innerHTML = "";
  if (list.length === 0) {
    grid.innerHTML = `<div class="no-result">No products found.</div>`;
    return;
  }
  list.forEach(p => {
    const card = document.createElement("div");
    card.className = "product-card";
    card.innerHTML = `
      <img src="${p.image}" alt="${p.title}">
      <h3>${p.title}</h3>
      <p class="small-muted">${p.category}</p>
      <p class="price">${formatINR(p.price)}</p>
      <div class="card-actions">
        <button class="btn btn-outline view-btn" data-id="${p.id}">View</button>
        <button class="btn btn-primary add-btn" data-id="${p.id}">Add</button>
      </div>
    `;
    grid.appendChild(card);
  });
  // attach listeners (delegation)
  grid.onclick = (e) => {
    const view = e.target.closest(".view-btn");
    const add = e.target.closest(".add-btn");
    if (view) {
      const id = view.dataset.id;
      // open product page with id param
      window.location.href = `product.html?id=${encodeURIComponent(id)}`;
    }
    if (add) {
      const id = add.dataset.id;
      addToCart(id, 1);
      showToast("Added to cart");
    }
  };
}

function applySearchAndFilter() {
  const qEl = document.querySelector(".search-box");
  const q = qEl ? qEl.value.trim().toLowerCase() : "";
  const activeCatBtn = document.querySelector(".cat-btn.active");
  const cat = activeCatBtn && activeCatBtn.dataset.cat !== "All" ? activeCatBtn.dataset.cat : null;
  let filtered = PRODUCTS.filter(p => {
    const matchesQ = q === "" || p.title.toLowerCase().includes(q) || p.description.toLowerCase().includes(q);
    const matchesCat = !cat || p.category === cat;
    return matchesQ && matchesCat;
  });
  renderProductsGrid(filtered);
}

/* ====== PRODUCT DETAIL PAGE FUNCTIONS ====== */
function showProductDetailFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");
  if (!id) { document.getElementById("productArea").innerHTML = "<p>Product not found.</p>"; return; }
  const p = PRODUCTS.find(x => x.id === id);
  if (!p) { document.getElementById("productArea").innerHTML = "<p>Product not found.</p>"; return; }
  document.getElementById("detailImage").src = p.image;
  document.getElementById("detailTitle").textContent = p.title;
  document.getElementById("detailCategory").textContent = p.category;
  document.getElementById("detailPrice").textContent = formatINR(p.price);
  document.getElementById("detailDesc").textContent = p.description;
  document.getElementById("addDetailBtn").onclick = () => {
    const qty = Number(document.getElementById("qtyInput").value) || 1;
    addToCart(p.id, qty);
    showToast("Added to cart");
  };
}

/* ====== CART FUNCTIONS (works across pages) ====== */
function addToCart(productId, qty = 1) {
  loadCart();
  if (!cart[productId]) cart[productId] = 0;
  cart[productId] += Number(qty);
  if (cart[productId] <= 0) delete cart[productId];
  saveCart();
  updateCartBadge();
}

function removeFromCart(productId) {
  loadCart();
  delete cart[productId];
  saveCart();
  updateCartBadge();
}

function changeQty(productId, newQty) {
  loadCart();
  if (newQty <= 0) { removeFromCart(productId); return; }
  cart[productId] = Number(newQty);
  saveCart();
  updateCartBadge();
}

function cartTotals() {
  loadCart();
  const items = Object.keys(cart).map(id => {
    const p = PRODUCTS.find(x => x.id === id);
    return p ? { product: p, qty: cart[id] } : null;
  }).filter(Boolean);
  const totalQty = items.reduce((s, it) => s + it.qty, 0);
  const totalPrice = items.reduce((s, it) => s + it.qty * it.product.price, 0);
  return { items, totalQty, totalPrice };
}

function renderCartPage() {
  const container = document.getElementById("cartList");
  const summary = document.getElementById("cartSummary");
  if (!container) return;
  const { items, totalQty, totalPrice } = cartTotals();
  container.innerHTML = "";
  if (items.length === 0) {
    container.innerHTML = `<div class="alert">Cart is empty.</div>`;
    summary.innerHTML = "";
    return;
  }
  items.forEach(it => {
    const row = document.createElement("div");
    row.className = "cart-row";
    row.innerHTML = `
      <img src="${it.product.image}" alt="" class="cart-img">
      <div class="cart-info">
        <h4>${it.product.title}</h4>
        <p class="small-muted">${it.product.category}</p>
        <p>${formatINR(it.product.price)} x ${it.qty} = <strong>${formatINR(it.product.price * it.qty)}</strong></p>
        <div class="cart-controls">
          <button class="btn small dec" data-id="${it.product.id}">-</button>
          <input class="qty-input" data-id="${it.product.id}" value="${it.qty}" />
          <button class="btn small inc" data-id="${it.product.id}">+</button>
          <button class="btn small remove text-danger" data-id="${it.product.id}">Remove</button>
        </div>
      </div>
    `;
    container.appendChild(row);
  });

  summary.innerHTML = `
    <div class="summary-card">
      <p>Total items: <strong>${totalQty}</strong></p>
      <p>Total price: <strong>${formatINR(totalPrice)}</strong></p>
      <button id="checkoutBtn" class="btn btn-success">Mock Checkout</button>
    </div>
  `;

  // attach cart controls
  container.onclick = (e) => {
    const dec = e.target.closest(".dec");
    const inc = e.target.closest(".inc");
    const rem = e.target.closest(".remove");
    if (dec) {
      const id = dec.dataset.id;
      const cur = cart[id] || 0;
      changeQty(id, Number(cur) - 1);
      renderCartPage();
    }
    if (inc) {
      const id = inc.dataset.id;
      const cur = cart[id] || 0;
      changeQty(id, Number(cur) + 1);
      renderCartPage();
    }
    if (rem) {
      const id = rem.dataset.id;
      removeFromCart(id);
      renderCartPage();
    }
  };

  // qty manual edit
  container.querySelectorAll(".qty-input").forEach(inp => {
    inp.addEventListener("change", (ev) => {
      const id = ev.target.dataset.id;
      const v = Number(ev.target.value) || 1;
      changeQty(id, v);
      renderCartPage();
    });
  });

  document.getElementById("checkoutBtn").onclick = () => {
    alert("This is a mock checkout. Order placed (demo).");
    cart = {}; saveCart(); renderCartPage(); updateCartBadge();
  };
}

/* ====== UI: small toast and cart badge ====== */
function showToast(msg) {
  // simple alert-like small notification (non-blocking)
  const el = document.createElement("div");
  el.className = "toast-msg";
  el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(()=> el.classList.add("visible"), 50);
  setTimeout(()=> { el.classList.remove("visible"); setTimeout(()=>el.remove(),300); }, 1600);
}

function updateCartBadge() {
  const badge = document.querySelector(".cart-badge");
  if (!badge) return;
  const { totalQty } = cartTotals();
  badge.textContent = totalQty || 0;
}

/* ====== SMALL INIT depending on page ====== */
function initCommonUI() {
  // fill header categories container if exists
  renderCategoriesInto();
  // wire up search box if present
  const search = document.querySelector(".search-box");
  if (search) {
    search.addEventListener("input", applySearchAndFilter);
  }
  // category buttons
  document.addEventListener("click", (e) => {
    const cb = e.target.closest(".cat-btn");
    if (cb) {
      // toggle active
      document.querySelectorAll(".cat-btn").forEach(b=>b.classList.remove("active"));
      cb.classList.add("active");
      applySearchAndFilter();
    }
  });

  // cart badge update (header)
  updateCartBadge();
}

/* ====== PAGE SPECIFIC INIT ====== */
document.addEventListener("DOMContentLoaded", () => {
  loadCart();
  initCommonUI();

  if (page === "" || page.endsWith("index.html")) {
    // index page: render list and categories
    renderProductsGrid(PRODUCTS);
  } else if (page.endsWith("product.html")) {
    showProductDetailFromUrl();
  } else if (page.endsWith("cart.html")) {
    renderCartPage();
  }
});

