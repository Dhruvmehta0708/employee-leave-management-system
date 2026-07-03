requireRole('employee');

const applyForm = document.getElementById('applyForm');
const alertBox = document.getElementById('alertBox');
const submitBtn = document.getElementById('submitBtn');

function showAlert(message, type) {
  alertBox.textContent = message;
  alertBox.className = `alert alert-${type}`;
}

applyForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const leave_type = document.getElementById('leaveType').value;
  const start_date = document.getElementById('startDate').value;
  const end_date = document.getElementById('endDate').value;
  const reason = document.getElementById('reason').value.trim();

  // Client-side validation - date order check karte hain server hit karne se pehle
  if (new Date(start_date) > new Date(end_date)) {
    showAlert('Start date cannot be after end date', 'danger');
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = 'Submitting...';

  try {
    await apiRequest('/leaves', 'POST', { leave_type, start_date, end_date, reason });
    showAlert('Leave request submitted successfully! Redirecting...', 'success');
    setTimeout(() => window.location.href = 'leave-history.html', 1200);
  } catch (err) {
    showAlert(err.message, 'danger');
    submitBtn.disabled = false;
    submitBtn.textContent = 'Submit Request';
  }
});
