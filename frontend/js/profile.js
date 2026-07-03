requireLogin();

async function loadProfile() {
  try {
    const data = await apiRequest('/employees/me');
    const emp = data.employee;

    document.getElementById('pName').textContent = emp.name;
    document.getElementById('pEmail').textContent = emp.email;
    document.getElementById('pDept').textContent = emp.department || '-';
    document.getElementById('pRole').textContent = emp.role;
    // created_at ab "YYYY-MM-DD HH:MM:SS" string hai (dateStrings: true backend config ki wajah se).
    // Sirf date part chahiye - space se split karke pehla hissa le rahe hain,
    // 'new Date()' se parse karne ke bajaye, kyunki ye format sab browsers mein consistently parse nahi hota.
    document.getElementById('pJoined').textContent = emp.created_at.split(' ')[0];
  } catch (err) {
    alert('Failed to load profile: ' + err.message);
  }
}

loadProfile();
