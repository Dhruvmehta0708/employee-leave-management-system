// Ye file har page mein include hogi - saara backend communication yahan se hota hai.
// Ek jagah rakhne se agar backend URL change ho, sirf ek line change karni padegi.

const API_BASE_URL = 'http://localhost:5000/api';

// Token ko browser ke localStorage mein store kar rahe hain.
// Note: production apps mein httpOnly cookies zyada secure hoti hain,
// lekin MVP/learning project ke liye localStorage simple aur common approach hai.
function saveSession(token, user) {
  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(user));
}

function getToken() {
  return localStorage.getItem('token');
}

function getUser() {
  const user = localStorage.getItem('user');
  return user ? JSON.parse(user) : null;
}

function clearSession() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
}

// Har protected page ke top pe ye call karo.
// Agar token nahi hai to login page pe bhej do.
function requireLogin() {
  if (!getToken()) {
    window.location.href = 'index.html';
  }
}

// Agar galat role wala user kisi page pe aa gaya (jaise employee manager-dashboard pe),
// to usko wapas bhej do.
function requireRole(role) {
  requireLogin();
  const user = getUser();
  if (user.role !== role) {
    window.location.href = user.role === 'manager' ? 'manager-dashboard.html' : 'employee-dashboard.html';
  }
}

// Common wrapper - har API call yahan se guzarti hai.
// Token automatically header mein add ho jaata hai agar available hai.
async function apiRequest(endpoint, method = 'GET', body = null) {
  const headers = { 'Content-Type': 'application/json' };
  const token = getToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const config = { method, headers };
  if (body) {
    config.body = JSON.stringify(body);
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
  const data = await response.json();

  // 401 aane ka matlab token expire ho gaya ya invalid hai - logout kar do
  if (response.status === 401) {
    clearSession();
    window.location.href = 'index.html';
    return;
  }

  if (!response.ok) {
    // Error ko throw kar rahe hain taaki calling code catch block mein handle kare
    throw new Error(data.message || 'Something went wrong');
  }

  return data;
}

function logout() {
  clearSession();
  window.location.href = 'index.html';
}
