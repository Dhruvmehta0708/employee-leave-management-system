requireRole('manager');

let historyModal;

function statusBadge(status) {
  const classMap = {
    pending: 'status-badge-pending',
    approved: 'status-badge-approved',
    rejected: 'status-badge-rejected'
  };
  return `<span class="badge ${classMap[status]}">${status}</span>`;
}

async function searchEmployees() {
  const search = document.getElementById('searchInput').value.trim();
  const container = document.getElementById('employeeCards');
  container.innerHTML = '<p class="text-muted">Loading...</p>';

  try {
    const params = new URLSearchParams();
    if (search) params.append('search', search);

    const data = await apiRequest(`/manager/employees?${params.toString()}`);

    if (data.employees.length === 0) {
      container.innerHTML = '<p class="text-muted">No employees found</p>';
      return;
    }

    container.innerHTML = data.employees.map(emp => `
      <div class="col-md-4 mb-3">
        <div class="card stat-card p-3">
          <h6>${emp.name}</h6>
          <p class="mb-1 text-muted" style="font-size: 0.85rem;">${emp.email}</p>
          <p class="mb-2 text-muted" style="font-size: 0.85rem;">${emp.department || 'No department'}</p>
          <button class="btn btn-sm btn-outline-primary" onclick="viewHistory(${emp.id}, '${emp.name}')">View Leave History</button>
        </div>
      </div>
    `).join('');
  } catch (err) {
    container.innerHTML = `<p class="text-danger">${err.message}</p>`;
  }
}

async function viewHistory(employeeId, name) {
  document.getElementById('historyModalTitle').textContent = `${name}'s Leave History`;
  const tbody = document.getElementById('historyTableBody');
  tbody.innerHTML = '<tr><td colspan="4" class="text-center">Loading...</td></tr>';
  historyModal.show();

  try {
    const data = await apiRequest(`/manager/employees/${employeeId}/leaves`);

    if (data.leaves.length === 0) {
      tbody.innerHTML = '<tr><td colspan="4" class="text-center text-muted">No leave history</td></tr>';
      return;
    }

    tbody.innerHTML = data.leaves.map(leave => `
      <tr>
        <td>${leave.leave_type}</td>
        <td>${leave.start_date}</td>
        <td>${leave.end_date}</td>
        <td>${statusBadge(leave.status)}</td>
      </tr>
    `).join('');
  } catch (err) {
    tbody.innerHTML = `<tr><td colspan="4" class="text-center text-danger">${err.message}</td></tr>`;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  historyModal = new bootstrap.Modal(document.getElementById('historyModal'));
  searchEmployees(); // page load pe saare employees dikha do
});
