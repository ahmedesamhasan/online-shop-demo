function formatPrice(price) {
  return `$${Number(price).toFixed(2)}`;
}

function getQueryParams() {
  return new URLSearchParams(window.location.search);
}

function buildPageUrl(page, params = {}) {
  const url = new URL(page, window.location.href);

  Object.entries(params).forEach(([key, value]) => {
    if (value === '' || value === null || value === undefined) return;
    url.searchParams.set(key, value);
  });

  return url.pathname + url.search;
}

function renderFlash(containerId) {
  const flash = readFlashMessage();
  if (!flash) return;

  const container = document.getElementById(containerId);
  if (!container) return;

  const level = flash.type === 'danger' ? 'danger' : flash.type === 'warning' ? 'warning' : 'success';
  container.innerHTML = `<div class="alert alert-${level}" role="alert">${flash.message}</div>`;
}

function fillCategoryOptions(selectId, includeAll = false) {
  const select = document.getElementById(selectId);
  if (!select) return;

  const categories = getCategories();
  const firstOption = includeAll ? '<option value="">All categories</option>' : '<option value="">Choose category</option>';

  select.innerHTML = firstOption + categories.map((category) => (
    `<option value="${category.id}">${category.name}</option>`
  )).join('');
}

function renderNavbar() {
  const authArea = document.getElementById('authArea');
  if (!authArea) return;

  if (isLoggedIn()) {
    authArea.innerHTML = `
      <a href="dashboard.html" class="btn btn-outline-dark btn-sm">Dashboard</a>
      <button class="btn btn-dark btn-sm" id="logoutButton">Logout</button>
    `;

    const logoutButton = document.getElementById('logoutButton');
    logoutButton?.addEventListener('click', () => {
      logout();
      setFlashMessage('You have been logged out.', 'success');
      window.location.href = 'login.html';
    });
  } else {
    authArea.innerHTML = `<a href="login.html" class="btn btn-dark btn-sm">Login</a>`;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  renderNavbar();
});
