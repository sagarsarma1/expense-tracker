import { db } from '../src/db/db.js';
import { addCategory, getCategories, updateCategory, deleteCategory } from '../src/db/category-repository.js';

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


describe('Category Repository', () => {
    beforeAll(async () => {
        await require('../src/db/db.js').initializeDatabase();
    });

    beforeEach(() => {
        // Reset mocks before each test
        db.run.mockClear();
        db.exec.mockClear();
        db.getRowsModified.mockClear();
        db.exec.mockImplementation(() => []); // Reset default for exec
    });

    describe('addCategory', () => {
        test('should add a new category successfully', async () => {
            db.exec.mockImplementationOnce(() => []); // No existing category
            const category = await addCategory({ name: 'Food' });
            expect(category).toEqual({ id: 'mock-uuid', name: 'Food' });
            expect(db.run).toHaveBeenCalledWith("INSERT INTO categories (id, name) VALUES (?, ?)", ['mock-uuid', 'Food']);
        });

        test('should throw error if category name is empty', async () => {
            await expect(addCategory({ name: '' })).rejects.toThrow("Category name is required.");
        });

        test('should throw error if category name is duplicate', async () => {
            db.exec.mockImplementationOnce(() => [{ values: [['existing-id']] }]); // Simulate existing category
            await expect(addCategory({ name: 'Food' })).rejects.toThrow("Category with name 'Food' already exists.");
        });
    });

    describe('getCategories', () => {
        test('should return an empty array if no categories exist', async () => {
            db.exec.mockImplementationOnce(() => []);
            const categories = await getCategories();
            expect(categories).toEqual([]);
        });

        test('should return a list of categories', async () => {
            db.exec.mockImplementationOnce(() => [{
                columns: ['id', 'name'],
                values: [
                    ['id-1', 'Food'],
                    ['id-2', 'Transport']
                ]
            }]);
            const categories = await getCategories();
            expect(categories).toEqual([
                { id: 'id-1', name: 'Food' },
                { id: 'id-2', name: 'Transport' }
            ]);
        });
    });

    describe('updateCategory', () => {
        test('should update an existing category successfully', async () => {
            db.exec.mockImplementationOnce(() => [{ values: [['id-1', 'Old Name']] }]); // Current category
            db.exec.mockImplementationOnce(() => []); // No duplicate name
            db.run.mockImplementationOnce(() => { db.getRowsModified.mockReturnValueOnce(1); }); // Simulate successful update
            const updatedCategory = await updateCategory('id-1', { name: 'New Name' });
            expect(updatedCategory).toEqual({ id: 'id-1', name: 'New Name' });
            expect(db.run).toHaveBeenCalledWith("UPDATE categories SET name = ? WHERE id = ?", ['New Name', 'id-1']);
        });

        test('should throw error if category not found', async () => {
            db.exec.mockImplementationOnce(() => []); // No current category
            await expect(updateCategory('non-existent-id', { name: 'New Name' })).rejects.toThrow("Category with ID 'non-existent-id' not found.");
        });

        test('should throw error if new name is duplicate', async () => {
            db.exec.mockImplementationOnce(() => [{ values: [['id-1', 'Old Name']] }]); // Current category
            db.exec.mockImplementationOnce(() => [{ values: [['duplicate-id']] }]); // Duplicate name found
            await expect(updateCategory('id-1', { name: 'Existing Name' })).rejects.toThrow("Category with name 'Existing Name' already exists.");
        });
    });

    describe('deleteCategory', () => {
        test('should delete a category successfully', async () => {
            db.run.mockImplementationOnce(() => { db.getRowsModified.mockReturnValueOnce(1); }); // Simulate successful delete
            await deleteCategory('id-1');
            expect(db.run).toHaveBeenCalledWith("DELETE FROM categories WHERE id = ?", ['id-1']);
        });

        test('should throw error if category not found', async () => {
            db.run.mockImplementationOnce(() => { /* no-op */ }); // Simulate no delete
            db.getRowsModified.mockReturnValueOnce(0); // Explicitly set rows modified to 0
            await expect(deleteCategory('non-existent-id')).rejects.toThrow("Category with ID 'non-existent-id' not found.");
        });
    });
});