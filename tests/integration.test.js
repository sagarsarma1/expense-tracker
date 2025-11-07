import { JSDOM } from 'jsdom';
import { initializeDatabase, db } from '../backend/src/db/db.js';
import { addCategory, getCategories } from '../backend/src/db/category-repository.js';
import { addExpense, getExpenses } from '../backend/src/db/expense-repository.js';
import { renderExpenseForm } from '../frontend/src/components/expense-form.js';
import { renderCategoryManagement } from '../frontend/src/components/category-management.js';
import { renderExpenseList } from '../frontend/src/components/expense-list.js';
import { renderDashboard } from '../frontend/src/components/dashboard.js';

// Mock sql.js and uuid to control their behavior in tests
jest.mock('sql.js', () => {
    const mockDb = {
        run: jest.fn(),
        exec: jest.fn(() => []), // Default to empty array for exec
        getRowsModified: jest.fn(() => 0),
        export: jest.fn(() => new Uint8Array()),
    };
    return jest.fn(() => Promise.resolve({
        Database: jest.fn(() => mockDb),
    }));
});

jest.mock('uuid', () => ({
    v4: jest.fn(() => 'mock-uuid'),
}));

// Mock the db.js module to prevent actual IndexedDB calls during tests
jest.mock('../backend/src/db/db.js', () => {
    const actualDb = jest.requireActual('../backend/src/db/db.js');
    const mockDbInstance = {
        run: jest.fn(),
        exec: jest.fn(() => []),
        getRowsModified: jest.fn(() => 0),
        export: jest.fn(() => new Uint8Array()),
    };
    return {
        ...actualDb,
        initializeDatabase: jest.fn(async () => {
            // Simulate in-memory database initialization for tests
            actualDb.db = mockDbInstance; // Assign the mock instance to the exported db
            actualDb.db.run(`
                CREATE TABLE IF NOT EXISTS categories (
                    id TEXT PRIMARY KEY,
                    name TEXT NOT NULL UNIQUE
                );
            `);
            actualDb.db.run(`
                CREATE TABLE IF NOT EXISTS expenses (
                    id TEXT PRIMARY KEY,
                    amount REAL NOT NULL,
                    date TEXT NOT NULL,
                    category_id TEXT NOT NULL,
                    payment_method TEXT NOT NULL,
                    description TEXT,
                    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
                );
            `);
            return actualDb.db;
        }),
        saveDatabaseToIndexedDB: jest.fn(async () => {}), // Mock saving to IndexedDB
        db: mockDbInstance, // Export the mock instance
    };
});

// Mock Chart.js to prevent actual chart rendering in tests
jest.mock('chart.js', () => ({
    Chart: jest.fn(() => ({
        destroy: jest.fn(),
    })),
    registerables: [],
}));


describe('End-to-End Integration Tests', () => {
    let dom;
    let container;

    beforeEach(async () => {
        dom = new JSDOM(`<!DOCTYPE html><body><div id="app"></div></body>`);
        global.window = dom.window;
        global.document = dom.window.document;
        global.alert = jest.fn();
        global.confirm = jest.fn();
        global.prompt = jest.fn();

        container = document.getElementById('app');
        jest.clearAllMocks();

        // Reset the mock database before each test
        await initializeDatabase();
        db.run.mockClear();
        db.exec.mockClear();
        db.getRowsModified.mockClear();
        db.exec.mockImplementation((sql, params) => {
            if (sql.includes("SELECT name FROM categories WHERE id = ?")) {
                // Simulate category lookup for expense adding
                const categoryId = params[0];
                const mockCategory = mockCategories.find(cat => cat.id === categoryId);
                return mockCategory ? [{ values: [[mockCategory.name]] }] : [];
            }
            if (sql.includes("SELECT id, name FROM categories")) {
                return mockCategories.length > 0 ? [{ columns: ['id', 'name'], values: mockCategories.map(c => [c.id, c.name]) }] : [];
            }
            if (sql.includes("SELECT e.id, e.amount, e.date, e.category_id, c.name as category_name, e.payment_method, e.description FROM expenses e JOIN categories c ON e.category_id = c.id")) {
                return mockExpenses.length > 0 ? [{ columns: ['id', 'amount', 'date', 'category_id', 'category_name', 'payment_method', 'description'], values: mockExpenses.map(e => [e.id, e.amount, e.date, e.category_id, e.category_name, e.payment_method, e.description]) }] : [];
            }
            return [];
        });
        db.run.mockImplementation((sql, params) => {
            if (sql.includes("INSERT INTO categories")) {
                const [id, name] = params;
                mockCategories.push({ id, name });
                db.getRowsModified.mockReturnValueOnce(1);
            } else if (sql.includes("INSERT INTO expenses")) {
                const [id, amount, date, category_id, payment_method, description] = params;
                const category_name = mockCategories.find(cat => cat.id === category_id)?.name || 'Unknown';
                mockExpenses.push({ id, amount, date, category_id, category_name, payment_method, description });
                db.getRowsModified.mockReturnValueOnce(1);
            } else if (sql.includes("UPDATE categories")) {
                const [name, id] = params;
                const index = mockCategories.findIndex(cat => cat.id === id);
                if (index !== -1) {
                    mockCategories[index].name = name;
                    db.getRowsModified.mockReturnValueOnce(1);
                } else {
                    db.getRowsModified.mockReturnValueOnce(0);
                }
            } else if (sql.includes("DELETE FROM categories")) {
                const [id] = params;
                const initialLength = mockCategories.length;
                mockCategories = mockCategories.filter(cat => cat.id !== id);
                db.getRowsModified.mockReturnValueOnce(initialLength - mockCategories.length);
            } else if (sql.includes("DELETE FROM expenses")) {
                const [id] = params;
                const initialLength = mockExpenses.length;
                mockExpenses = mockExpenses.filter(exp => exp.id !== id);
                db.getRowsModified.mockReturnValueOnce(initialLength - mockExpenses.length);
            }
        });
    });

    afterEach(() => {
        global.window.close();
        global.window = undefined;
        global.document = undefined;
        global.alert = undefined;
        global.confirm = undefined;
        global.prompt = undefined;
        mockCategories.length = 0; // Clear mock data
        mockExpenses.length = 0; // Clear mock data
    });

    test('should allow adding a category and then an expense using that category', async () => {
        // 1. Render Category Management and add a category
        renderCategoryManagement(container);
        const categoryNameInput = container.querySelector('#category-name');
        categoryNameInput.value = 'Utilities';
        container.querySelector('#add-category-submit-btn').click();
        await new Promise(process.nextTick); // Wait for async operations

        expect(global.alert).toHaveBeenCalledWith('Category added successfully!');
        expect(getCategories).toHaveBeenCalled();
        expect(mockCategories).toContainEqual({ id: 'mock-uuid', name: 'Utilities' });

        // 2. Render Expense Form and add an expense using the new category
        renderExpenseForm(container);
        await new Promise(process.nextTick); // Wait for categories to load in expense form

        container.querySelector('#amount').value = '75.00';
        container.querySelector('#date').value = '2025-03-01';
        container.querySelector('#category').value = 'mock-uuid'; // Use the newly added category ID
        container.querySelector('#payment-method').value = 'Bank Transfer';
        container.querySelector('#description').value = 'Monthly electricity bill';
        container.querySelector('#expense-form').dispatchEvent(new dom.window.Event('submit', { bubbles: true }));
        await new Promise(process.nextTick); // Wait for async operations

        expect(global.alert).toHaveBeenCalledWith('Expense added successfully!');
        expect(addExpense).toHaveBeenCalled();
        expect(mockExpenses).toContainEqual(expect.objectContaining({
            amount: 75.00,
            category_id: 'mock-uuid',
            category_name: 'Utilities',
        }));

        // 3. Render Expense List and verify the expense is there
        renderExpenseList(container);
        await new Promise(process.nextTick); // Wait for expenses to load

        const expenseItems = container.querySelectorAll('#expense-list li');
        expect(expenseItems.length).toBe(1);
        expect(expenseItems[0].textContent).toContain('Utilities');
        expect(expenseItems[0].textContent).toContain('$75.00');
    });

    test('should display dashboard charts after adding expenses', async () => {
        // Add a category
        renderCategoryManagement(container);
        container.querySelector('#category-name').value = 'Groceries';
        container.querySelector('#add-category-submit-btn').click();
        await new Promise(process.nextTick);

        // Add an expense
        renderExpenseForm(container);
        await new Promise(process.nextTick);
        container.querySelector('#amount').value = '150.00';
        container.querySelector('#date').value = '2025-04-10';
        container.querySelector('#category').value = 'mock-uuid';
        container.querySelector('#payment-method').value = 'Credit Card';
        container.querySelector('#expense-form').dispatchEvent(new dom.window.Event('submit', { bubbles: true }));
        await new Promise(process.nextTick);

        // Render Dashboard
        renderDashboard(container);
        await new Promise(process.nextTick);

        expect(container.querySelector('h2').textContent).toBe('Expense Dashboard');
        expect(Chart).toHaveBeenCalledTimes(2); // Pie and Line chart
    });
});