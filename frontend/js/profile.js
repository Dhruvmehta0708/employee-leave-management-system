requireLogin();

async function loadProfile() {
  try {
    const data = await apiRequest('/employees/me');
    const emp = data.employee;

    document.getElementById('pName').textContent = emp.name;
    document.getElementById('pEmail').textContent = emp.email;
    document.getElementById('pDept').textContent = emp.department || '-';
    document.getElementById('pRole').textContent = emp.role;
    document.getElementById('pJoined').textContent = new Date(emp.created_at).toLocaleDateString();
  } catch (err) {
    alert('Failed to load profile: ' + err.message);
  }
}

loadProfile();
