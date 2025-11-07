import './style.css';
import { initializeDatabase } from '../../backend/src/db/db.js';
import { renderExpenseForm } from './components/expense-form.js';
import { renderCategoryManagement } from './components/category-management.js';
import { renderExpenseList } from './components/expense-list.js';
import { renderDashboard } from './components/dashboard.js';

async function initApp() {
  await initializeDatabase();
  const app = document.querySelector('#app');
  app.innerHTML = `
    <h1>Expense Tracker</h1>
    <nav>
      <a href="#record-expense" id="nav-record-expense">Record Expense</a>
      <a href="#view-expenses" id="nav-view-expenses">View Expenses</a>
      <a href="#manage-categories" id="nav-manage-categories">Manage Categories</a>
      <a href="#dashboard" id="nav-dashboard">Dashboard</a>
    </nav>
    <div id="content">
      <p>Welcome to your Expense Tracker!</p>
    </div>
  `;

  const contentDiv = app.querySelector('#content');

  app.querySelector('#nav-record-expense').addEventListener('click', (e) => {
    e.preventDefault();
    renderExpenseForm(contentDiv);
  });

  app.querySelector('#nav-view-expenses').addEventListener('click', (e) => {
    e.preventDefault();
    renderExpenseList(contentDiv);
  });

  app.querySelector('#nav-manage-categories').addEventListener('click', (e) => {
    e.preventDefault();
    renderCategoryManagement(contentDiv);
  });

  app.querySelector('#nav-dashboard').addEventListener('click', (e) => {
    e.preventDefault();
    renderDashboard(contentDiv);
  });

  // Initial render
  renderExpenseForm(contentDiv);
}

initApp();