import { getExpenses, deleteExpense } from '../../../backend/src/db/expense-repository.js';
import { getCategories } from '../../../backend/src/db/category-repository.js';

export function renderExpenseList(container) {
    container.innerHTML = `
        <h2>View Expenses</h2>
        <div id="filters">
            <label for="filter-start-date">Start Date:</label>
            <input type="date" id="filter-start-date">

            <label for="filter-end-date">End Date:</label>
            <input type="date" id="filter-end-date">

            <label for="filter-category">Category:</label>
            <select id="filter-category">
                <option value="">All Categories</option>
            </select>

            <label for="filter-min-amount">Min Amount:</label>
            <input type="number" id="filter-min-amount" step="0.01">

            <label for="filter-max-amount">Max Amount:</label>
            <input type="number" id="filter-max-amount" step="0.01">

            <button id="apply-filters-btn">Apply Filters</button>
            <button id="clear-filters-btn">Clear Filters</button>
        </div>
        <ul id="expense-list"></ul>
    `;

    const expenseList = container.querySelector('#expense-list');
    const filterStartDateInput = container.querySelector('#filter-start-date');
    const filterEndDateInput = container.querySelector('#filter-end-date');
    const filterCategorySelect = container.querySelector('#filter-category');
    const filterMinAmountInput = container.querySelector('#filter-min-amount');
    const filterMaxAmountInput = container.querySelector('#filter-max-amount');
    const applyFiltersBtn = container.querySelector('#apply-filters-btn');
    const clearFiltersBtn = container.querySelector('#clear-filters-btn');

    async function loadCategoriesForFilter() {
        const categories = await getCategories();
        filterCategorySelect.innerHTML = '<option value="">All Categories</option>';
        categories.forEach(category => {
            const option = document.createElement('option');
            option.value = category.id;
            option.textContent = category.name;
            filterCategorySelect.appendChild(option);
        });
    }

    async function loadExpenses(filters = {}) {
        const expenses = await getExpenses(filters);
        expenseList.innerHTML = '';
        if (expenses.length === 0) {
            expenseList.innerHTML = '<p>No expenses recorded yet.</p>';
        } else {
            expenses.forEach(expense => {
                const li = document.createElement('li');
                li.innerHTML = `
                    <span>${expense.date} - ${expense.category_name} - $${expense.amount.toFixed(2)} (${expense.payment_method})</span>
                    <p>${expense.description || 'No description'}</p>
                    <button data-id="${expense.id}" class="edit-expense-btn">Edit</button>
                    <button data-id="${expense.id}" class="delete-expense-btn">Delete</button>
                `;
                expenseList.appendChild(li);
            });

            container.querySelectorAll('.delete-expense-btn').forEach(button => {
                button.addEventListener('click', async (event) => {
                    const id = event.target.dataset.id;
                    if (confirm('Are you sure you want to delete this expense?')) {
                        try {
                            await deleteExpense(id);
                            alert('Expense deleted successfully!');
                            loadExpenses(getCurrentFilters());
                        } catch (error) {
                            alert(`Error deleting expense: ${error.message}`);
                            console.error('Error deleting expense:', error);
                        }
                    }
                });
            });

            container.querySelectorAll('.edit-expense-btn').forEach(button => {
                button.addEventListener('click', (event) => {
                    const id = event.target.dataset.id;
                    alert(`Edit functionality for expense ID: ${id} not yet implemented.`);
                    // This would ideally navigate to the expense form with pre-filled data for editing
                });
            });
        }
    }

    function getCurrentFilters() {
        const filters = {};
        if (filterStartDateInput.value) filters.startDate = filterStartDateInput.value;
        if (filterEndDateInput.value) filters.endDate = filterEndDateInput.value;
        if (filterCategorySelect.value) filters.category_id = filterCategorySelect.value;
        if (filterMinAmountInput.value) filters.minAmount = parseFloat(filterMinAmountInput.value);
        if (filterMaxAmountInput.value) filters.maxAmount = parseFloat(filterMaxAmountInput.value);
        return filters;
    }

    applyFiltersBtn.addEventListener('click', () => {
        loadExpenses(getCurrentFilters());
    });

    clearFiltersBtn.addEventListener('click', () => {
        filterStartDateInput.value = '';
        filterEndDateInput.value = '';
        filterCategorySelect.value = '';
        filterMinAmountInput.value = '';
        filterMaxAmountInput.value = '';
        loadExpenses();
    });

    loadCategoriesForFilter();
    loadExpenses();
}