import { db, uuidv4, saveDatabaseToIndexedDB } from './db.js';

/**
 * @typedef {Object} ExpenseInput
 * @property {number} amount - The monetary value of the expense.
 * @property {string} date - The date when the expense occurred (ISO 8601 format).
 * @property {string} category_id - The UUID of the category to which the expense belongs.
 * @property {string} payment_method - The method used for payment.
 * @property {string} [description] - A brief description of the expense.
 */

/**
 * @typedef {Object} Expense
 * @property {string} id - Unique identifier for the expense.
 * @property {number} amount - The monetary value of the expense.
 * @property {string} date - The date when the expense occurred (ISO 8601 format).
 * @property {string} category_id - The UUID of the category.
 * @property {string} category_name - The name of the category.
 * @property {string} payment_method - The method used for payment.
 * @property {string} [description] - A brief description of the expense.
 */

/**
 * @typedef {Object} ExpenseFilters
 * @property {string} [startDate] - Optional start date for filtering (ISO 8601 format).
 * @property {string} [endDate] - Optional end date for filtering (ISO 8601 format).
 * @property {string} [category_id] - Optional UUID of the category for filtering.
 * @property {number} [minAmount] - Optional minimum amount for filtering.
 * @property {number} [maxAmount] - Optional maximum amount for filtering.
 */

/**
 * Validates expense input data.
 * @param {ExpenseInput} expense - The expense object to validate.
 * @throws {Error} If validation fails.
 */
function validateExpenseInput(expense) {
    if (!expense.amount || typeof expense.amount !== 'number' || expense.amount <= 0) {
        throw new Error("Amount must be a positive numerical value.");
    }
    if (!expense.date || !/^\d{4}-\d{2}-\d{2}$/.test(expense.date)) {
        throw new Error("Date must be a valid ISO 8601 date (YYYY-MM-DD).");
    }
    const expenseDate = new Date(expense.date);
    if (expenseDate > new Date()) {
        throw new Error("Date cannot be in the future.");
    }
    if (!expense.category_id) {
        throw new Error("Category ID is required.");
    }
    if (!expense.payment_method) {
        throw new Error("Payment method is required.");
    }
}

/**
 * Adds a new expense record to the database.
 * @param {ExpenseInput} expenseInput - An object conforming to the ExpenseInput structure.
 * @returns {Promise<Expense>} A Promise that resolves to the newly created Expense object.
 * @throws {Error} If validation fails or database operation fails.
 */
async function addExpense(expenseInput) {
    validateExpenseInput(expenseInput);

    // Check if category_id exists
    const categoryCheck = db.exec("SELECT name FROM categories WHERE id = ?", [expenseInput.category_id]);
    if (categoryCheck.length === 0) {
        throw new Error(`Category with ID '${expenseInput.category_id}' not found.`);
    }
    const categoryName = categoryCheck[0].values[0][0];

    const id = uuidv4();
    db.run(
        "INSERT INTO expenses (id, amount, date, category_id, payment_method, description) VALUES (?, ?, ?, ?, ?, ?)",
        [id, expenseInput.amount, expenseInput.date, expenseInput.category_id, expenseInput.payment_method, expenseInput.description || null]
    );
    await saveDatabaseToIndexedDB();
    return { ...expenseInput, id, category_name: categoryName };
}

/**
 * Retrieves a list of expenses from the database, optionally filtered.
 * @param {ExpenseFilters} [filters] - An optional object conforming to the ExpenseFilters structure.
 * @returns {Promise<Expense[]>} A Promise that resolves to an array of Expense objects.
 */
async function getExpenses(filters = {}) {
    let query = `
        SELECT
            e.id, e.amount, e.date, e.category_id, c.name as category_name, e.payment_method, e.description
        FROM
            expenses e
        JOIN
            categories c ON e.category_id = c.id
    `;
    const params = [];
    const conditions = [];

    if (filters.startDate) {
        conditions.push("e.date >= ?");
        params.push(filters.startDate);
    }
    if (filters.endDate) {
        conditions.push("e.date <= ?");
        params.push(filters.endDate);
    }
    if (filters.category_id) {
        conditions.push("e.category_id = ?");
        params.push(filters.category_id);
    }
    if (filters.minAmount) {
        conditions.push("e.amount >= ?");
        params.push(filters.minAmount);
    }
    if (filters.maxAmount) {
        conditions.push("e.amount <= ?");
        params.push(filters.maxAmount);
    }

    if (conditions.length > 0) {
        query += " WHERE " + conditions.join(" AND ");
    }

    query += " ORDER BY e.date DESC";

    const res = db.exec(query, params);
    if (res.length === 0) {
        return [];
    }

    return res[0].values.map(row => ({
        id: row[0],
        amount: row[1],
        date: row[2],
        category_id: row[3],
        category_name: row[4],
        payment_method: row[5],
        description: row[6]
    }));
}

/**
 * Updates an existing expense record.
 * @param {string} id - The UUID of the expense to update.
 * @param {Partial<ExpenseInput>} updates - An object containing the fields to update, conforming to Partial<ExpenseInput>.
 * @returns {Promise<Expense>} A Promise that resolves to the updated Expense object.
 * @throws {Error} If expense not found, validation fails, or database operation fails.
 */
async function updateExpense(id, updates) {
    if (!id) {
        throw new Error("Expense ID is required for update.");
    }
    if (!updates || Object.keys(updates).length === 0) {
        throw new Error("No updates provided for expense.");
    }

    const currentExpenseRes = db.exec("SELECT * FROM expenses WHERE id = ?", [id]);
    if (currentExpenseRes.length === 0) {
        throw new Error(`Expense with ID '${id}' not found.`);
    }

    const currentExpense = currentExpenseRes[0].values[0];
    const currentExpenseHeaders = currentExpenseRes[0].columns;
    const currentExpenseObj = {};
    currentExpenseHeaders.forEach((header, index) => {
        currentExpenseObj[header] = currentExpense[index];
    });

    const updatedExpense = { ...currentExpenseObj, ...updates };
    validateExpenseInput(updatedExpense); // Validate the combined object

    // Check if category_id exists if it's being updated
    if (updates.category_id && updates.category_id !== currentExpenseObj.category_id) {
        const categoryCheck = db.exec("SELECT name FROM categories WHERE id = ?", [updates.category_id]);
        if (categoryCheck.length === 0) {
            throw new Error(`Category with ID '${updates.category_id}' not found.`);
        }
    }

    const setClauses = [];
    const params = [];
    for (const key in updates) {
        if (updates.hasOwnProperty(key) && key !== 'id') {
            setClauses.push(`${key} = ?`);
            params.push(updates[key]);
        }
    }

    if (setClauses.length === 0) {
        return getExpenses({ id: id }).then(res => res[0]); // No actual updates, return current expense
    }

    params.push(id);
    db.run(`UPDATE expenses SET ${setClauses.join(", ")} WHERE id = ?`, params);
    await saveDatabaseToIndexedDB();

    // Retrieve the updated expense with category name
    return getExpenses({ id: id }).then(res => res[0]);
}

/**
 * Deletes an expense record from the database.
 * @param {string} id - The UUID of the expense to delete.
 * @returns {Promise<void>} A Promise that resolves when the expense is successfully deleted.
 * @throws {Error} If expense not found or database operation fails.
 */
async function deleteExpense(id) {
    if (!id) {
        throw new Error("Expense ID is required for deletion.");
    }

    db.run("DELETE FROM expenses WHERE id = ?", [id]);
    if (db.getRowsModified() === 0) {
        throw new Error(`Expense with ID '${id}' not found.`);
    }
    await saveDatabaseToIndexedDB();
}

export { addExpense, getExpenses, updateExpense, deleteExpense };