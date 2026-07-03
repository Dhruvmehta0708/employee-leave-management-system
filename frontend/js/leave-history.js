requireRole('employee');

let editModal; // Bootstrap modal instance, DOM load hone ke baad set hoga

function statusBadge(status) {
  const classMap = {
    pending: 'status-badge-pending',
    approved: 'status-badge-approved',
    rejected: 'status-badge-rejected'
  };
  return `<span class="badge ${classMap[status]}">${status}</span>`;
}

async function loadLeaves() {
  const status = document.getElementById('filterStatus').value;
  const leave_type = document.getElementById('filterType').value;

  // Query string dynamically banate hain - sirf jo filter select kiya hai wahi bhejte hain
  const params = new URLSearchParams();
  if (status) params.append('status', status);
  if (leave_type) params.append('leave_type', leave_type);

  const tbody = document.getElementById('leaveTableBody');
  tbody.innerHTML = '<tr><td colspan="7" class="text-center py-3">Loading...</td></tr>';

  try {
    const data = await apiRequest(`/leaves?${params.toString()}`);

    if (data.leaves.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7" class="text-center text-muted py-3">No leave requests found</td></tr>';
      return;
    }

    tbody.innerHTML = data.leaves.map(leave => `
      <tr>
        <td>${leave.leave_type}</td>
        <td>${leave.start_date}</td>
        <td>${leave.end_date}</td>
        <td>${leave.reason || '-'}</td>
        <td>${statusBadge(leave.status)}</td>
        <td>${leave.manager_comments || '-'}</td>
        <td>
          ${leave.status === 'pending' ? `
            <button class="btn btn-sm btn-outline-primary" onclick="openEditModal(${JSON.stringify(leave).replace(/"/g, '&quot;')})">Edit</button>
            <button class="btn btn-sm btn-outline-danger" onclick="cancelLeave(${leave.id})">Cancel</button>
          ` : '-'}
        </td>
      </tr>
    `).join('');
  } catch (err) {
    tbody.innerHTML = `<tr><td colspan="7" class="text-center text-danger py-3">${err.message}</td></tr>`;
  }
}

function openEditModal(leave) {
  document.getElementById('editLeaveId').value = leave.id;
  document.getElementById('editLeaveType').value = leave.leave_type;
  document.getElementById('editStartDate').value = leave.start_date.split('T')[0];
  document.getElementById('editEndDate').value = leave.end_date.split('T')[0];
  document.getElementById('editReason').value = leave.reason || '';
  editModal.show();
}

async function submitEdit() {
  const id = document.getElementById('editLeaveId').value;
  const leave_type = document.getElementById('editLeaveType').value;
  const start_date = document.getElementById('editStartDate').value;
  const end_date = document.getElementById('editEndDate').value;
  const reason = document.getElementById('editReason').value;

  try {
    await apiRequest(`/leaves/${id}`, 'PUT', { leave_type, start_date, end_date, reason });
    editModal.hide();
    loadLeaves();
  } catch (err) {
    alert('Failed to update: ' + err.message);
  }
}

async function cancelLeave(id) {
  // Destructive action hai isliye confirm karwa rahe hain
  if (!confirm('Are you sure you want to cancel this leave request?')) return;

  try {
    await apiRequest(`/leaves/${id}`, 'DELETE');
    loadLeaves();
  } catch (err) {
    alert('Failed to cancel: ' + err.message);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  editModal = new bootstrap.Modal(document.getElementById('editModal'));
  loadLeaves();
});
