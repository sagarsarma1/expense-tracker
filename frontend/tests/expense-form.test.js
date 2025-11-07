import { renderExpenseForm } from '../src/components/expense-form.js';
import { addExpense } from '../../backend/src/db/expense-repository.js';
import { getCategories } from '../../backend/src/db/category-repository.js';

jest.mock('../../backend/src/db/expense-repository.js', () => ({
    addExpense: jest.fn(),
}));

jest.mock('../../backend/src/db/category-repository.js', () => ({
    getCategories: jest.fn(),
}));

describe('Expense Form', () => {
    let container;

    beforeEach(() => {
        container = document.createElement('div');
        document.body.appendChild(container);
        jest.clearAllMocks();

        // Mock default successful category load
        getCategories.mockResolvedValue([
            { id: 'cat1', name: 'Food' },
            { id: 'cat2', name: 'Transport' },
        ]);
    });

    afterEach(() => {
        document.body.removeChild(container);
    });

    test('should render the expense form correctly', async () => {
        await renderExpenseForm(container);

        expect(container.querySelector('h2').textContent).toBe('Record New Expense');
        expect(container.querySelector('#amount')).not.toBeNull();
        expect(container.querySelector('#date')).not.toBeNull();
        expect(container.querySelector('#category')).not.toBeNull();
        expect(container.querySelector('#payment-method')).not.toBeNull();
        expect(container.querySelector('#description')).not.toBeNull();
        expect(container.querySelector('button[type="submit"]').textContent).toBe('Add Expense');
    });

    test('should load categories into the select dropdown', async () => {
        await renderExpenseForm(container);

        const categorySelect = container.querySelector('#category');
        expect(categorySelect.options.length).toBe(2);
        expect(categorySelect.options[0].value).toBe('cat1');
        expect(categorySelect.options[0].textContent).toBe('Food');
        expect(categorySelect.options[1].value).toBe('cat2');
        expect(categorySelect.options[1].textContent).toBe('Transport');
    });

    test('should display "No categories available" if no categories are returned', async () => {
        getCategories.mockResolvedValueOnce([]);
        await renderExpenseForm(container);

        const categorySelect = container.querySelector('#category');
        expect(categorySelect.options.length).toBe(1);
        expect(categorySelect.options[0].textContent).toBe('No categories available. Add one!');
        expect(categorySelect.options[0].disabled).toBe(true);
    });

    test('should call addExpense with correct data on form submission', async () => {
        await renderExpenseForm(container);

        document.getElementById('amount').value = '100.50';
        document.getElementById('date').value = '2025-01-20';
        document.getElementById('category').value = 'cat1';
        document.getElementById('payment-method').value = 'Cash';
        document.getElementById('description').value = 'Test expense';

        addExpense.mockResolvedValueOnce({}); // Simulate successful addition

        const form = container.querySelector('#expense-form');
        form.dispatchEvent(new Event('submit', { bubbles: true }));

        await new Promise(process.nextTick); // Wait for async operations

        expect(addExpense).toHaveBeenCalledWith({
            amount: 100.50,
            date: '2025-01-20',
            category_id: 'cat1',
            payment_method: 'Cash',
            description: 'Test expense',
        });
        expect(form.querySelector('#amount').value).toBe(''); // Form should reset
    });

    test('should show an alert if addExpense fails', async () => {
        await renderExpenseForm(container);

        document.getElementById('amount').value = '10';
        document.getElementById('date').value = '2025-01-20';
        document.getElementById('category').value = 'cat1';
        document.getElementById('payment-method').value = 'Card';
        document.getElementById('description').value = 'Failed expense';

        const errorMessage = 'Failed to add expense due to validation.';
        addExpense.mockRejectedValueOnce(new Error(errorMessage));

        const alertMock = jest.spyOn(window, 'alert').mockImplementation(() => {});

        const form = container.querySelector('#expense-form');
        form.dispatchEvent(new Event('submit', { bubbles: true }));

        await new Promise(process.nextTick); // Wait for async operations

        expect(alertMock).toHaveBeenCalledWith(`Error adding expense: ${errorMessage}`);
        alertMock.mockRestore();
    });
});