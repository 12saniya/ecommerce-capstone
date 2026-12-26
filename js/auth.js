const BASE_URL = "https://fakestoreapi.com";

async function request(path) {
  const response = await fetch(BASE_URL + path);
  if (!response.ok) {
    throw new Error("Request failed with status " + response.status);
  }
  return response.json();
}

export function getProducts() {
  return request("/products");
}

export function getCategories() {
  return request("/products/categories");
}
