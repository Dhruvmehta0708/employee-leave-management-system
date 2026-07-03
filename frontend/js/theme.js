// Dark mode toggle - Bootstrap 5.3 ka built-in theming system use kar rahe hain.
// Bootstrap ke saare colors (bg, text, card, etc.) `data-bs-theme` attribute ke
// hisaab se khud adjust ho jaate hain - hume manually har element ka color change
// nahi karna padta.

// Page load hote hi saved preference apply karo (default: light)
function applyStoredTheme() {
  const savedTheme = localStorage.getItem('theme') || 'light';
  document.documentElement.setAttribute('data-bs-theme', savedTheme);
  updateThemeIcon(savedTheme);
}

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-bs-theme');
  const next = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-bs-theme', next);
  localStorage.setItem('theme', next);
  updateThemeIcon(next);
}

// Button ka icon badalte hain taaki user ko pata chale current mode kya hai
function updateThemeIcon(theme) {
  const btn = document.getElementById('themeToggleBtn');
  if (btn) {
    btn.textContent = theme === 'dark' ? '☀️ Light' : '🌙 Dark';
  }
}

// Turant apply karo - body render hone se pehle, taaki "flash of light mode" na dikhe
applyStoredTheme();

// Button DOM mein render hone ke baad icon text dubara set karo
// (script <head> mein chalta hai, us waqt tak button exist nahi karta)
document.addEventListener('DOMContentLoaded', () => {
  const savedTheme = localStorage.getItem('theme') || 'light';
  updateThemeIcon(savedTheme);
});

