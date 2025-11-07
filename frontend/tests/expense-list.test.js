import { renderExpenseList } from '../src/components/expense-list.js';
import { getExpenses, deleteExpense } from '../../backend/src/db/expense-repository.js';
import { getCategories } from '../../backend/src/db/category-repository.js';

jest.mock('../../backend/src/db/expense-repository.js', () => ({
    getExpenses: jest.fn(),
    deleteExpense: jest.fn(),
}));

jest.mock('../../backend/src/db/category-repository.js', () => ({
    getCategories: jest.fn(),
}));

describe('Expense List', () => {
    let container;
    const mockCategories = [
        { id: 'cat1', name: 'Food' },
        { id: 'cat2', name: 'Transport' },
    ];
    const mockExpenses = [
        { id: 'exp1', amount: 50.00, date: '2025-01-01', category_id: 'cat1', category_name: 'Food', payment_method: 'Cash', description: 'Lunch' },
        { id: 'exp2', amount: 25.50, date: '2025-01-05', category_id: 'cat2', category_name: 'Transport', payment_method: 'Card', description: 'Bus fare' },
    ];

    beforeEach(() => {
        container = document.createElement('div');
        document.body.appendChild(container);
        jest.clearAllMocks();

        getCategories.mockResolvedValue(mockCategories);
        getExpenses.mockResolvedValue(mockExpenses);
    });

    afterEach(() => {
        document.body.removeChild(container);
    });

    test('should render the expense list UI correctly', async () => {
        await renderExpenseList(container);

        expect(container.querySelector('h2').textContent).toBe('View Expenses');
        expect(container.querySelector('#filters')).not.toBeNull();
        expect(container.querySelector('#expense-list')).not.toBeNull();
    });

    test('should load categories into the filter dropdown', async () => {
        await renderExpenseList(container);

        const filterCategorySelect = container.querySelector('#filter-category');
        expect(filterCategorySelect.options.length).toBe(mockCategories.length + 1); // +1 for "All Categories"
        expect(filterCategorySelect.options[1].value).toBe('cat1');
        expect(filterCategorySelect.options[1].textContent).toBe('Food');
    });

    test('should load expenses into the list', async () => {
        await renderExpenseList(container);

        const expenseItems = container.querySelectorAll('#expense-list li');
        expect(expenseItems.length).toBe(mockExpenses.length);
        expect(expenseItems[0].querySelector('span').textContent).toContain('Food');
        expect(expenseItems[1].querySelector('span').textContent).toContain('Transport');
    });

    test('should display "No expenses recorded yet" if no expenses are returned', async () => {
        getExpenses.mockResolvedValueOnce([]);
        await renderExpenseList(container);

        expect(container.querySelector('#expense-list p').textContent).toBe('No expenses recorded yet.');
    });

    test('should call getExpenses with filters when apply filters button is clicked', async () => {
        await renderExpenseList(container);

        container.querySelector('#filter-start-date').value = '2025-01-01';
        container.querySelector('#filter-end-date').value = '2025-01-03';
        container.querySelector('#filter-category').value = 'cat1';
        container.querySelector('#filter-min-amount').value = '10';
        container.querySelector('#filter-max-amount').value = '60';

        getExpenses.mockResolvedValueOnce([mockExpenses[0]]); // Mock filtered result

        container.querySelector('#apply-filters-btn').click();

        await new Promise(process.nextTick); // Wait for async operations

        expect(getExpenses).toHaveBeenCalledWith({
            startDate: '2025-01-01',
            endDate: '2025-01-03',
            category_id: 'cat1',
            minAmount: 10,
            maxAmount: 60,
        });
        const expenseItems = container.querySelectorAll('#expense-list li');
        expect(expenseItems.length).toBe(1);
        expect(expenseItems[0].querySelector('span').textContent).toContain('Food');
    });

    test('should clear filters and reload expenses when clear filters button is clicked', async () => {
        await renderExpenseList(container);

        container.querySelector('#filter-start-date').value = '2025-01-01';
        container.querySelector('#filter-category').value = 'cat1';

        container.querySelector('#clear-filters-btn').click();

        await new Promise(process.nextTick); // Wait for async operations

        expect(container.querySelector('#filter-start-date').value).toBe('');
        expect(container.querySelector('#filter-category').value).toBe('');
        expect(getExpenses).toHaveBeenCalledWith({}); // Called with empty filters
    });

    test('should call deleteExpense when delete button is clicked', async () => {
        await renderExpenseList(container);

        const deleteButton = container.querySelector('.delete-expense-btn');
        deleteExpense.mockResolvedValueOnce(); // Simulate successful deletion

        const confirmMock = jest.spyOn(window, 'confirm').mockReturnValue(true);
        const alertMock = jest.spyOn(window, 'alert').mockImplementation(() => {});

        deleteButton.click();

        await new Promise(process.nextTick); // Wait for async operations

        expect(confirmMock).toHaveBeenCalledWith('Are you sure you want to delete this expense?');
        expect(deleteExpense).toHaveBeenCalledWith('exp1');
        expect(alertMock).toHaveBeenCalledWith('Expense deleted successfully!');
        expect(getExpenses).toHaveBeenCalledTimes(2); // Initial load + after delete

        confirmMock.mockRestore();
        alertMock.mockRestore();
    });

    test('should show an alert when edit button is clicked', async () => {
        await renderExpenseList(container);

        const editButton = container.querySelector('.edit-expense-btn');
        const alertMock = jest.spyOn(window, 'alert').mockImplementation(() => {});

        editButton.click();

        expect(alertMock).toHaveBeenCalledWith('Edit functionality for expense ID: exp1 not yet implemented.');
        alertMock.mockRestore();
    });
});