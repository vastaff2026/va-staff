document.addEventListener("DOMContentLoaded", () => {
  setupTabs();
  setupSearch();
  setupCheckout();
  init();
});

/* TABS */
function setupTabs() {
  document.querySelectorAll(".tab-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
      document.querySelectorAll(".tab-section").forEach(s => s.classList.remove("visible"));

      btn.classList.add("active");
      document.getElementById(btn.dataset.tab).classList.add("visible");
    });
  });
}

/* JSON LOADER */
async function loadJSON(path) {
  const res = await fetch(path);
  if (!res.ok) throw new Error("Failed to load " + path);
  return await res.json();
}

/* RENDER SECTIONS */
async function renderProducts() {
  const products = await loadJSON("data/products.json");
  const list = document.getElementById("product-list");
  list.innerHTML = "";

  products.forEach(p => {
    list.innerHTML += `
      <div class="card">
        <img src="${p.image}" alt="${p.name}">
        <h3>${p.name}</h3>
        <p>${p.description}</p>
      </div>`;
  });
}

async function renderServices() {
  const services = await loadJSON("data/services.json");
  const list = document.getElementById("service-list");
  list.innerHTML = "";

  services.forEach(s => {
    list.innerHTML += `
      <div class="card">
        <img src="${s.image}" alt="${s.name}">
        <h3>${s.name}</h3>
        <p>${s.description}</p>
      </div>`;
  });
}

async function renderGallery() {
  const gallery = await loadJSON("data/gallery.json");
  const grid = document.getElementById("gallery-grid");
  grid.innerHTML = "";

  gallery.forEach(g => {
    grid.innerHTML += `
      <div class="gallery-item">
        <img src="${g.image}" alt="${g.description}">
        <p>${g.description}</p>
      </div>`;
  });

  document.getElementById("gallery-count").textContent = gallery.length;
}

/* SHOP */
let ALL_PRODUCTS = [];

async function renderShop() {
  ALL_PRODUCTS = await loadJSON("data/products.json");
  renderShopGrid(ALL_PRODUCTS);
}

function renderShopGrid(products) {
  const grid = document.getElementById("shop-products");
  grid.innerHTML = "";

  products.forEach(p => {
    grid.innerHTML += `
      <div class="shop-card">
        <img src="${p.image}" alt="${p.name}">
        <h3>${p.name}</h3>
        <p>${p.description}</p>
        <p class="price">${p.price.toLocaleString()} FCFA</p>
        <button class="btn-primary" onclick="addToCart('${p.id}')">Add to Basket</button>
      </div>`;
  });
}

/* SEARCH */
function setupSearch() {
  const input = document.getElementById("product-search");
  input.addEventListener("input", e => {
    const term = e.target.value.toLowerCase();
    const filtered = ALL_PRODUCTS.filter(p =>
      p.name.toLowerCase().includes(term) ||
      p.description.toLowerCase().includes(term)
    );
    renderShopGrid(filtered);
  });
}

/* CART */
const CART_KEY = "vastaff_cart";

function getCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
  } catch {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  renderCart();
  updateCartCount();
}

function updateCartCount() {
  const cart = getCart();
  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  document.getElementById("cart-count").textContent = count;
}

window.addToCart = function (id) {
  const product = ALL_PRODUCTS.find(p => p.id === id);
  if (!product) return;

  const cart = getCart();
  const existing = cart.find(i => i.id === id);

  if (existing) existing.qty += 1;
  else cart.push({ id: product.id, name: product.name, price: product.price, qty: 1 });

  saveCart(cart);
};

function renderCart() {
  const cart = getCart();
  const container = document.getElementById("cart-items");
  const totalEl = document.getElementById("cart-total");

  container.innerHTML = "";
  let total = 0;

  cart.forEach(item => {
    const line = item.price * item.qty;
    total += line;

    container.innerHTML += `
      <div class="cart-item">
        <span>${item.name} x${item.qty}</span>
        <span>${line.toLocaleString()} FCFA</span>
      </div>`;
  });

  totalEl.textContent = `${total.toLocaleString()} FCFA`;

  const waBtn = document.getElementById("wa-order-btn");
  waBtn.href = "https://wa.me/237653517350?text=" + encodeURIComponent(generateWhatsAppMessage());
}

function generateWhatsAppMessage() {
  const cart = getCart();
  if (!cart.length) return "Hello, I would like to make an inquiry.";

  let msg = "Hello, I want to place an order:\n\n";
  cart.forEach(item => {
    msg += `${item.name} x${item.qty} = ${(item.price * item.qty).toLocaleString()} FCFA\n`;
  });
  msg += `\nTotal: ${document.getElementById("cart-total").textContent}`;
  return msg;
}

/* PAYMENT POPUP & CHECKOUT */
function openMomoPopup() {
  document.getElementById("momo-popup").style.display = "flex";
}

function closeMomoPopup() {
  document.getElementById("momo-popup").style.display = "none";
}

function setupCheckout() {
  document.getElementById("checkout-btn").addEventListener("click", () => {
    const cart = getCart();
    if (!cart.length) {
      alert("Your basket is empty.");
      return;
    }

    let body = "New order from V.A STAFF website:%0D%0A%0D%0A";
    cart.forEach(item => {
      body += `- ${item.name} x${item.qty} = ${(item.price * item.qty).toLocaleString()} FCFA%0D%0A`;
    });
    body += `%0D%0ATotal: ${document.getElementById("cart-total").textContent}%0D%0A`;

    const mailto = `mailto:vastaff2026@gmail.com?subject=New%20Order%20from%20Website&body=${body}`;
    window.location.href = mailto;

    openMomoPopup();
  });
}

/* INIT */
async function init() {
  try {
    await renderProducts();
    await renderServices();
    await renderGallery();
    await renderShop();
  } catch (e) {
    console.error(e);
  }

  renderCart();
  updateCartCount();
  document.getElementById("year").textContent = new Date().getFullYear();
}
