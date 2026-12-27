const SESSION_KEY = "capstoneUser";
const DEMO_USER = { username: "demo", password: "demo123" };

export function login(username, password) {
  if (username === DEMO_USER.username && password === DEMO_USER.password) {
    localStorage.setItem(SESSION_KEY, username);
    return true;
  }
  return false;
}

export function logout() {
  localStorage.removeItem(SESSION_KEY);
}

export function getCurrentUser() {
  return localStorage.getItem(SESSION_KEY);
}
