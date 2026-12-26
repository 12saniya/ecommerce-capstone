const CART_KEY = "capstoneCart";
const PRODUCTS_KEY = "capstoneMyProducts";

function read(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) || [];
  } catch (error) {
    return [];
  }
}

function write(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

/* ---------- Cart ---------- */
export function getCart() {
  return read(CART_KEY);
}

export function addToCart(product) {
  const cart = getCart();
  const existing = cart.find(function (item) { return item.id === product.id; });
  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({ id: product.id, title: product.title, price: product.price, quantity: 1 });
  }
  write(CART_KEY, cart);
}

export function removeFromCart(id) {
  write(CART_KEY, getCart().filter(function (item) { return item.id !== id; }));
}

export function clearCart() {
  write(CART_KEY, []);
}

/* ---------- My products (create, read, update, delete) ---------- */
export function getMyProducts() {
  return read(PRODUCTS_KEY);
}

export function createProduct(data) {
  const products = getMyProducts();
  products.push({
    id: "my-" + Date.now(),
    title: data.title,
    price: Number(data.price),
    category: data.category.toLowerCase(),
    image: data.image || "",
    mine: true
  });
  write(PRODUCTS_KEY, products);
}

export function updateProduct(id, data) {
  const products = getMyProducts().map(function (p) {
    if (p.id !== id) return p;
    return Object.assign({}, p, {
      title: data.title,
      price: Number(data.price),
      category: data.category.toLowerCase(),
      image: data.image || ""
    });
  });
  write(PRODUCTS_KEY, products);
}

export function deleteProduct(id) {
  write(PRODUCTS_KEY, getMyProducts().filter(function (p) { return p.id !== id; }));
}
