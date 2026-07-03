requireRole('manager');

let rejectModal;

async function loadPending() {
  const tbody = document.getElementById('pendingTableBody');
  tbody.innerHTML = '<tr><td colspan="7" class="text-center py-3">Loading...</td></tr>';

  try {
    const data = await apiRequest('/manager/pending-leaves');

    if (data.leaves.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7" class="text-center text-muted py-3">No pending requests</td></tr>';
      return;
    }

    tbody.innerHTML = data.leaves.map(leave => `
      <tr>
        <td>${leave.employee_name}</td>
        <td>${leave.department || '-'}</td>
        <td>${leave.leave_type}</td>
        <td>${leave.start_date}</td>
        <td>${leave.end_date}</td>
        <td>${leave.reason || '-'}</td>
        <td>
          <button class="btn btn-sm btn-success" onclick="approveLeave(${leave.id})">Approve</button>
          <button class="btn btn-sm btn-danger" onclick="openRejectModal(${leave.id})">Reject</button>
        </td>
      </tr>
    `).join('');
  } catch (err) {
    tbody.innerHTML = `<tr><td colspan="7" class="text-center text-danger py-3">${err.message}</td></tr>`;
  }
}

async function approveLeave(id) {
  if (!confirm('Approve this leave request?')) return;
  try {
    await apiRequest(`/leaves/${id}/approve`, 'PUT', {});
    loadPending();
  } catch (err) {
    alert('Failed to approve: ' + err.message);
  }
}

function openRejectModal(id) {
  document.getElementById('rejectLeaveId').value = id;
  document.getElementById('rejectComments').value = '';
  rejectModal.show();
}

async function submitReject() {
  const id = document.getElementById('rejectLeaveId').value;
  const comments = document.getElementById('rejectComments').value.trim();

  if (!comments) {
    alert('Please provide a reason for rejection');
    return;
  }

  try {
    await apiRequest(`/leaves/${id}/reject`, 'PUT', { comments });
    rejectModal.hide();
    loadPending();
  } catch (err) {
    alert('Failed to reject: ' + err.message);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  rejectModal = new bootstrap.Modal(document.getElementById('rejectModal'));
  loadPending();
});
