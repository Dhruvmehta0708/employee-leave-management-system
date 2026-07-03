// Agar user pehle se logged in hai, login page pe rukne ki zaroorat nahi -
// seedha uski dashboard pe bhej do.
if (getToken()) {
  const user = getUser();
  window.location.href = user.role === 'manager' ? 'manager-dashboard.html' : 'employee-dashboard.html';
}

const loginForm = document.getElementById('loginForm');
const errorAlert = document.getElementById('errorAlert');
const loginBtn = document.getElementById('loginBtn');

loginForm.addEventListener('submit', async (e) => {
  e.preventDefault(); // page reload rokna hai, form submit ko JS se handle karenge

  errorAlert.classList.add('d-none');
  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;

  // Loading state - button disable karke user ko feedback dena
  loginBtn.disabled = true;
  loginBtn.textContent = 'Logging in...';

  try {
    const data = await apiRequest('/auth/login', 'POST', { email, password });
    saveSession(data.token, data.user);

    // Role ke hisaab se sahi dashboard pe bhejo
    window.location.href = data.user.role === 'manager' ? 'manager-dashboard.html' : 'employee-dashboard.html';
  } catch (err) {
    errorAlert.textContent = err.message;
    errorAlert.classList.remove('d-none');
    loginBtn.disabled = false;
    loginBtn.textContent = 'Login';
  }
});
