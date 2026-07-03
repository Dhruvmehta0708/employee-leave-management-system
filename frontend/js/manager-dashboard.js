requireRole('manager');

const user = getUser();
document.getElementById('welcomeText').textContent = `Hi, ${user.name}`;

function statusBadge(status) {
  const classMap = {
    pending: 'status-badge-pending',
    approved: 'status-badge-approved',
    rejected: 'status-badge-rejected'
  };
  return `<span class="badge ${classMap[status]}">${status}</span>`;
}

async function loadDashboard() {
  try {
    const data = await apiRequest('/manager/dashboard');
    const stats = data.stats;

    document.getElementById('statEmployees').textContent = stats.totalEmployees || 0;
    document.getElementById('statPending').textContent = stats.pending || 0;
    document.getElementById('statApproved').textContent = stats.approved || 0;
    document.getElementById('statRejected').textContent = stats.rejected || 0;

    const tbody = document.getElementById('recentActivityBody');

    if (data.recentActivity.length === 0) {
      tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted py-3">No activity yet</td></tr>';
      return;
    }

    tbody.innerHTML = data.recentActivity.map(leave => `
      <tr>
        <td>${leave.employee_name}</td>
        <td>${leave.leave_type}</td>
        <td>${leave.start_date}</td>
        <td>${leave.end_date}</td>
        <td>${statusBadge(leave.status)}</td>
      </tr>
    `).join('');
  } catch (err) {
    alert('Failed to load dashboard: ' + err.message);
  }
}

loadDashboard();
