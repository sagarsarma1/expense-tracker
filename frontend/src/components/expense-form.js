import { addExpense } from '../../../backend/src/db/expense-repository.js';
import { getCategories } from '../../../backend/src/db/category-repository.js';

export function renderExpenseForm(container) {
    container.innerHTML = `
        <h2>Record New Expense</h2>
        <form id="expense-form">
            <div>
                <label for="amount">Amount:</label>
                <input type="number" id="amount" step="0.01" required>
            </div>
            <div>
                <label for="date">Date:</label>
                <input type="date" id="date" required>
            </div>
            <div>
                <label for="category">Category:</label>
                <select id="category" required></select>
                <button type="button" id="add-category-btn">Add New Category</button>
            </div>
            <div>
                <label for="payment-method">Payment Method:</label>
                <input type="text" id="payment-method" required>
            </div>
            <div>
                <label for="description">Description:</label>
                <textarea id="description"></textarea>
            </div>
            <button type="submit">Add Expense</button>
        </form>
    `;

    const categorySelect = container.querySelector('#category');
    const addCategoryButton = container.querySelector('#add-category-btn');
    const expenseForm = container.querySelector('#expense-form');

    async function loadCategories() {
        const categories = await getCategories();
        categorySelect.innerHTML = '';
        if (categories.length === 0) {
            const option = document.createElement('option');
            option.value = '';
            option.textContent = 'No categories available. Add one!';
            option.disabled = true;
            option.selected = true;
            categorySelect.appendChild(option);
        } else {
            categories.forEach(category => {
                const option = document.createElement('option');
                option.value = category.id;
                option.textContent = category.name;
                categorySelect.appendChild(option);
            });
        }
    }

    loadCategories();

    addCategoryButton.addEventListener('click', () => {
        const newCategoryName = prompt("Enter new category name:");
        if (newCategoryName) {
            // This would ideally open a modal or navigate to a category management page
            // For now, a simple prompt and reload
            alert("Category management UI not yet implemented. Please use the 'Manage Categories' link.");
            // In a real app, you'd call addCategory and then reload categories
            // For now, just re-load to show the prompt is a placeholder
            loadCategories();
        }
    });

    expenseForm.addEventListener('submit', async (event) => {
        event.preventDefault();

        const amount = parseFloat(document.getElementById('amount').value);
        const date = document.getElementById('date').value;
        const category_id = document.getElementById('category').value;
        const payment_method = document.getElementById('payment-method').value;
        const description = document.getElementById('description').value;

        try {
            await addExpense({ amount, date, category_id, payment_method, description });
            alert('Expense added successfully!');
            expenseForm.reset();
            loadCategories(); // Reload categories in case a new one was added (via prompt)
        } catch (error) {
            alert(`Error adding expense: ${error.message}`);
            console.error('Error adding expense:', error);
        }
    });
}