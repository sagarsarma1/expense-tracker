import { db } from '../src/db/db.js';
import { addExpense, getExpenses, updateExpense, deleteExpense } from '../src/db/expense-repository.js';
import { addCategory } from '../src/db/category-repository.js';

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
jest.mock('../src/db/db.js', () => {
    const actualDb = jest.requireActual('../src/db/db.js');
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

// Mock category-repository to control its behavior
jest.mock('../src/db/category-repository.js', () => ({
    addCategory: jest.fn(async ({ name }) => ({ id: 'mock-category-id', name })),
    getCategories: jest.fn(async () => ([{ id: 'mock-category-id', name: 'Groceries' }])),
    updateCategory: jest.fn(),
    deleteCategory: jest.fn(),
}));


describe('Expense Repository', () => {
    let mockCategoryId;

    beforeAll(async () => {
        await require('../src/db/db.js').initializeDatabase();
    });

    beforeEach(async () => {
        // Reset mocks before each test
        db.run.mockClear();
        db.exec.mockClear();
        db.getRowsModified.mockClear();

        // Mock addCategory to return a consistent ID
        require('../src/db/category-repository.js').addCategory.mockImplementation(async ({ name }) => {
            mockCategoryId = 'mock-category-id'; // Ensure mockCategoryId is set
            return { id: mockCategoryId, name };
        });

        // Add a mock category for expense tests
        const category = await addCategory({ name: 'Groceries' });
        mockCategoryId = category.id;

        // Re-mock db.exec for category lookup after category setup
        db.exec.mockImplementation((sql, params) => {
            if (sql.includes("SELECT name FROM categories WHERE id = ?") && params[0] === mockCategoryId) {
                return [{ values: [['Groceries']] }];
            }
            // Default behavior for other exec calls
            return [];
        });
    });

    describe('addExpense', () => {
        test('should add a new expense successfully', async () => {
            db.run.mockImplementationOnce(() => { db.getRowsModified.mockReturnValueOnce(1); }); // Simulate successful expense insert
            const expense = await addExpense({
                amount: 50.25,
                date: '2025-01-15',
                category_id: mockCategoryId,
                payment_method: 'Credit Card',
                description: 'Weekly groceries'
            });
            expect(expense).toEqual({
                id: 'mock-uuid',
                amount: 50.25,
                date: '2025-01-15',
                category_id: mockCategoryId,
                category_name: 'Groceries',
                payment_method: 'Credit Card',
                description: 'Weekly groceries'
            });
            expect(db.run).toHaveBeenCalledWith(
                "INSERT INTO expenses (id, amount, date, category_id, payment_method, description) VALUES (?, ?, ?, ?, ?, ?)",
                ['mock-uuid', 50.25, '2025-01-15', mockCategoryId, 'Credit Card', 'Weekly groceries']
            );
        });

        test('should throw error if amount is invalid', async () => {
            await expect(addExpense({
                amount: -10, date: '2025-01-15', category_id: mockCategoryId, payment_method: 'Cash'
            })).rejects.toThrow("Amount must be a positive numerical value.");
        });

        test('should throw error if date is invalid', async () => {
            await expect(addExpense({
                amount: 10, date: 'invalid-date', category_id: mockCategoryId, payment_method: 'Cash'
            })).rejects.toThrow("Date must be a valid ISO 8601 date (YYYY-MM-DD).");
        });

        test('should throw error if date is in the future', async () => {
            const futureDate = new Date();
            futureDate.setDate(futureDate.getDate() + 1);
            await expect(addExpense({
                amount: 10, date: futureDate.toISOString().split('T')[0], category_id: mockCategoryId, payment_method: 'Cash'
            })).rejects.toThrow("Date cannot be in the future.");
        });

        test('should throw error if category_id is not found', async () => {
            db.exec.mockImplementationOnce(() => []); // Category does not exist for this specific call
            await expect(addExpense({
                amount: 10, date: '2025-01-15', category_id: 'non-existent-id', payment_method: 'Cash'
            })).rejects.toThrow("Category with ID 'non-existent-id' not found.");
        });
    });

    describe('getExpenses', () => {
        test('should return an empty array if no expenses exist', async () => {
            db.exec.mockImplementationOnce(() => []);
            const expenses = await getExpenses();
            expect(expenses).toEqual([]);
        });

        test('should return a list of expenses', async () => {
            db.exec.mockImplementationOnce(() => [{
                columns: ['id', 'amount', 'date', 'category_id', 'category_name', 'payment_method', 'description'],
                values: [
                    ['exp-1', 25.00, '2025-01-01', mockCategoryId, 'Groceries', 'Cash', 'Milk'],
                    ['exp-2', 75.50, '2025-01-02', mockCategoryId, 'Groceries', 'Credit Card', 'Meat']
                ]
            }]);
            const expenses = await getExpenses();
            expect(expenses).toEqual([
                { id: 'exp-1', amount: 25.00, date: '2025-01-01', category_id: mockCategoryId, category_name: 'Groceries', payment_method: 'Cash', description: 'Milk' },
                { id: 'exp-2', amount: 75.50, date: '2025-01-02', category_id: mockCategoryId, category_name: 'Groceries', payment_method: 'Credit Card', description: 'Meat' }
            ]);
        });

        test('should filter expenses by category_id', async () => {
            db.exec.mockImplementationOnce(() => [{
                columns: ['id', 'amount', 'date', 'category_id', 'category_name', 'payment_method', 'description'],
                values: [
                    ['exp-1', 25.00, '2025-01-01', mockCategoryId, 'Groceries', 'Cash', 'Milk']
                ]
            }]);
            const expenses = await getExpenses({ category_id: mockCategoryId });
            expect(db.exec).toHaveBeenCalledWith(expect.stringContaining("WHERE e.category_id = ?"), [mockCategoryId]);
            expect(expenses.length).toBe(1);
        });
    });

    describe('updateExpense', () => {
        test('should update an existing expense successfully', async () => {
            // Mock current expense data
            db.exec.mockImplementationOnce(() => [{
                columns: ['id', 'amount', 'date', 'category_id', 'payment_method', 'description'],
                values: [['exp-1', 25.00, '2025-01-01', mockCategoryId, 'Cash', 'Milk']]
            }]);
            // Mock category check (if category_id is updated)
            db.exec.mockImplementationOnce(() => [{ values: [['Groceries']] }]);
            // Simulate successful update
            db.run.mockImplementationOnce(() => { db.getRowsModified.mockReturnValueOnce(1); });
            // Mock getExpenses after update
            require('../src/db/expense-repository.js').getExpenses.mockImplementationOnce(async (filters) => {
                if (filters.id === 'exp-1') {
                    return [{
                        id: 'exp-1', amount: 30.00, date: '2025-01-01', category_id: mockCategoryId, category_name: 'Groceries', payment_method: 'Credit Card', description: 'Updated Milk'
                    }];
                }
                return [];
            });

            const updatedExpense = await updateExpense('exp-1', { amount: 30.00, payment_method: 'Credit Card', description: 'Updated Milk' });
            expect(updatedExpense.amount).toBe(30.00);
            expect(updatedExpense.payment_method).toBe('Credit Card');
            expect(updatedExpense.description).toBe('Updated Milk');
            expect(db.run).toHaveBeenCalledWith(
                "UPDATE expenses SET amount = ?, payment_method = ?, description = ? WHERE id = ?",
                [30.00, 'Credit Card', 'Updated Milk', 'exp-1']
            );
        });

        test('should throw error if expense not found', async () => {
            db.exec.mockImplementationOnce(() => []); // No current expense
            await expect(updateExpense('non-existent-id', { amount: 10 })).rejects.toThrow("Expense with ID 'non-existent-id' not found.");
        });

        test('should throw error if updated category_id is not found', async () => {
            db.exec.mockImplementationOnce(() => [{
                columns: ['id', 'amount', 'date', 'category_id', 'payment_method', 'description'],
                values: [['exp-1', 25.00, '2025-01-01', mockCategoryId, 'Cash', 'Milk']]
            }]);
            db.exec.mockImplementationOnce(() => []); // Updated category does not exist
            await expect(updateExpense('exp-1', { category_id: 'non-existent-cat' })).rejects.toThrow("Category with ID 'non-existent-cat' not found.");
        });
    });

    describe('deleteExpense', () => {
        test('should delete an expense successfully', async () => {
            db.run.mockImplementationOnce(() => { db.getRowsModified.mockReturnValueOnce(1); }); // Simulate successful delete
            await deleteExpense('exp-1');
            expect(db.run).toHaveBeenCalledWith("DELETE FROM expenses WHERE id = ?", ['exp-1']);
        });

        test('should throw error if expense not found', async () => {
            db.run.mockImplementationOnce(() => { db.getRowsModified.mockReturnValueOnce(0); }); // Simulate no delete
            await expect(deleteExpense('non-existent-id')).rejects.toThrow("Expense with ID 'non-existent-id' not found.");
        });
    });
});