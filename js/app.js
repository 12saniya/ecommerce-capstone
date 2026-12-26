import { getProducts, getCategories } from "./api.js";
import { login, logout, getCurrentUser } from "./auth.js";
import * as store from "./store.js";

const views = ["login", "catalog", "cart", "manage"];
const state = { apiProducts: [], categories: [], search: "", category: "all", sort: "default", loading: false };
let messageTimer;

function el(id) {
  return document.getElementById(id);
}

/* ---------- Messages ---------- */
function showMessage(text, type) {
  const box = el("message");
  clearTimeout(messageTimer);
  box.textContent = text;
  box.className = type || "";
  box.hidden = false;
  if (type === "success") {
    messageTimer = setTimeout(function () { box.hidden = true; }, 3000);
  }
}

function hideMessage() {
  clearTimeout(messageTimer);
  el("message").hidden = true;
}

/* ---------- Navigation ---------- */
function updateNav() {
  el("main-nav").hidden = !getCurrentUser();
}

function updateCartCount() {
  const count = store.getCart().reduce(function (sum, item) { return sum + item.quantity; }, 0);
  el("cart-count").textContent = count;
}

function showView(name) {
  views.forEach(function (v) { el("view-" + v).hidden = v !== name; });
  el("main-nav").querySelectorAll("button[data-view]").forEach(function (b) {
    b.setAttribute("aria-current", b.dataset.view === name ? "page" : "false");
  });
  hideMessage();
  if (name === "catalog") {
    renderCategoryOptions();
    renderCatalog();
  }
  if (name === "cart") renderCart();
  if (name === "manage") renderManage();
}

/* ---------- Catalog ---------- */
function allProducts() {
  return store.getMyProducts().concat(state.apiProducts);
}

function getVisibleProducts() {
  const items = allProducts().filter(function (p) {
    const okCategory = state.category === "all" || p.category === state.category;
    const okSearch = p.title.toLowerCase().includes(state.search.toLowerCase());
    return okCategory && okSearch;
  });
  if (state.sort === "price-asc") items.sort(function (a, b) { return a.price - b.price; });
  if (state.sort === "price-desc") items.sort(function (a, b) { return b.price - a.price; });
  if (state.sort === "title") items.sort(function (a, b) { return a.title.localeCompare(b.title); });
  return items;
}

function renderCategoryOptions() {
  const select = el("category");
  const names = state.categories.slice();
  store.getMyProducts().forEach(function (p) {
    if (!names.includes(p.category)) names.push(p.category);
  });
  const options = ["all"].concat(names);
  select.innerHTML = "";
  options.forEach(function (name) {
    const option = document.createElement("option");
    option.value = name;
    option.textContent = name === "all" ? "All" : name;
    select.appendChild(option);
  });
  if (!options.includes(state.category)) state.category = "all";
  select.value = state.category;
}

function showSkeletons() {
  const list = el("product-list");
  list.innerHTML = "";
  el("status").textContent = "Loading products...";
  for (let i = 0; i < 6; i++) {
    const card = document.createElement("div");
    card.className = "card skeleton";
    list.appendChild(card);
  }
}

function buildCard(p) {
  const card = document.createElement("article");
  card.className = "card";
  if (p.image) {
    const img = document.createElement("img");
    img.src = p.image;
    img.alt = p.title;
    img.loading = "lazy";
    card.appendChild(img);
  }
  const title = document.createElement("h3");
  title.textContent = p.title;
  const price = document.createElement("p");
  price.textContent = "$" + Number(p.price).toFixed(2);
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = "Add to cart";
  button.addEventListener("click", function () {
    store.addToCart(p);
    updateCartCount();
    showMessage(p.title + " added to cart.", "success");
  });
  card.append(title, price, button);
  return card;
}

function renderCatalog() {
  if (state.loading) {
    showSkeletons();
    return;
  }
  const list = el("product-list");
  const items = getVisibleProducts();
  list.innerHTML = "";
  el("status").textContent = items.length + " products found";
  items.forEach(function (p) { list.appendChild(buildCard(p)); });
}

async function loadCatalog() {
  state.loading = true;
  renderCatalog();
  try {
    const results = await Promise.all([getProducts(), getCategories()]);
    state.apiProducts = results[0];
    state.categories = results[1];
    state.loading = false;
    renderCategoryOptions();
    renderCatalog();
  } catch (error) {
    state.loading = false;
    renderCatalog();
    showMessage("Could not load products from the server. Showing only your own products. Check your internet connection and reload the page.", "error");
  }
}

/* ---------- Cart ---------- */
function renderCart() {
  const list = el("cart-list");
  const cart = store.getCart();
  let total = 0;
  list.innerHTML = "";
  if (cart.length === 0) {
    const empty = document.createElement("p");
    empty.textContent = "Your cart is empty.";
    list.appendChild(empty);
  }
  cart.forEach(function (item) {
    const lineTotal = item.price * item.quantity;
    total += lineTotal;
    const row = document.createElement("div");
    row.className = "row";
    const info = document.createElement("span");
    info.textContent = item.title + " x " + item.quantity + " ($" + lineTotal.toFixed(2) + ")";
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "danger";
    remove.textContent = "Remove";
    remove.setAttribute("aria-label", "Remove " + item.title);
    remove.addEventListener("click", function () {
      store.removeFromCart(item.id);
      updateCartCount();
      renderCart();
    });
    row.append(info, remove);
    list.appendChild(row);
  });
  el("cart-total").textContent = "$" + total.toFixed(2);
}

/* ---------- Manage my products (CRUD) ---------- */
function resetForm() {
  el("product-form").reset();
  el("product-id").value = "";
  el("product-submit").textContent = "Add product";
  el("product-cancel").hidden = true;
}

function startEdit(p) {
  el("product-id").value = p.id;
  el("product-title").value = p.title;
  el("product-price").value = p.price;
  el("product-category").value = p.category;
  el("product-image").value = p.image || "";
  el("product-submit").textContent = "Save changes";
  el("product-cancel").hidden = false;
  el("product-title").focus();
}

function renderManage() {
  const list = el("my-products");
  const mine = store.getMyProducts();
  list.innerHTML = "";
  if (mine.length === 0) {
    const empty = document.createElement("li");
    empty.textContent = "You have not added any products yet.";
    list.appendChild(empty);
  }
  mine.forEach(function (p) {
    const item = document.createElement("li");
    item.className = "row";
    const info = document.createElement("span");
    info.textContent = p.title + " - $" + Number(p.price).toFixed(2) + " (" + p.category + ")";
    const edit = document.createElement("button");
    edit.type = "button";
    edit.className = "secondary";
    edit.textContent = "Edit";
    edit.setAttribute("aria-label", "Edit " + p.title);
    edit.addEventListener("click", function () { startEdit(p); });
    const del = document.createElement("button");
    del.type = "button";
    del.className = "danger";
    del.textContent = "Delete";
    del.setAttribute("aria-label", "Delete " + p.title);
    del.addEventListener("click", function () {
      if (confirm("Delete this product?")) {
        store.deleteProduct(p.id);
        renderManage();
        showMessage("Product deleted.", "success");
      }
    });
    item.append(info, edit, del);
    list.appendChild(item);
  });
}

/* ---------- Events ---------- */
el("login-form").addEventListener("submit", function (event) {
  event.preventDefault();
  if (login(el("username").value.trim(), el("password").value)) {
    el("login-form").reset();
    startApp();
  } else {
    showMessage("Wrong username or password. Try demo / demo123.", "error");
  }
});

el("logout").addEventListener("click", function () {
  logout();
  updateNav();
  showView("login");
});

el("main-nav").querySelectorAll("button[data-view]").forEach(function (button) {
  button.addEventListener("click", function () { showView(button.dataset.view); });
});

el("search").addEventListener("input", function (event) {
  state.search = event.target.value;
  renderCatalog();
});

el("category").addEventListener("change", function (event) {
  state.category = event.target.value;
  renderCatalog();
});

el("sort").addEventListener("change", function (event) {
  state.sort = event.target.value;
  renderCatalog();
});

el("clear-cart").addEventListener("click", function () {
  store.clearCart();
  updateCartCount();
  renderCart();
});

el("product-form").addEventListener("submit", function (event) {
  event.preventDefault();
  const data = {
    title: el("product-title").value.trim(),
    price: el("product-price").value,
    category: el("product-category").value.trim(),
    image: el("product-image").value.trim()
  };
  const id = el("product-id").value;
  if (id) {
    store.updateProduct(id, data);
    showMessage("Product updated.", "success");
  } else {
    store.createProduct(data);
    showMessage("Product added.", "success");
  }
  resetForm();
  renderManage();
});

el("product-cancel").addEventListener("click", resetForm);

/* ---------- Start ---------- */
function startApp() {
  updateNav();
  updateCartCount();
  showView("catalog");
  if (state.apiProducts.length === 0) loadCatalog();
}

if (getCurrentUser()) {
  startApp();
} else {
  updateNav();
  showView("login");
}
