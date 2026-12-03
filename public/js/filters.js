/**
 * Nestify - Property Filter Helpers
 */

document.addEventListener('DOMContentLoaded', () => {
  const maxRentInput = document.getElementById('maxRent');
  const maxRentDisplay = document.getElementById('maxRentVal');

  if (maxRentInput && maxRentDisplay) {
    maxRentInput.addEventListener('input', (e) => {
      const val = parseInt(e.target.value, 10);
      maxRentDisplay.textContent = new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0,
      }).format(val);
    });
  }

  // Quick reset button
  const resetBtn = document.getElementById('resetFilters');
  if (resetBtn) {
    resetBtn.addEventListener('click', (e) => {
      e.preventDefault();
      window.location.href = '/properties';
    });
  }
});
