import { db, uuidv4, saveDatabaseToIndexedDB } from './db.js';

/**
 * @typedef {Object} CategoryInput
 * @property {string} name - The name of the category.
 */

/**
 * @typedef {Object} Category
 * @property {string} id - Unique identifier for the category.
 * @property {string} name - The name of the category.
 */

/**
 * Adds a new category record to the database.
 * @param {CategoryInput} categoryInput - An object conforming to the CategoryInput structure.
 * @returns {Promise<Category>} A Promise that resolves to the newly created Category object.
 * @throws {Error} If validation fails (e.g., duplicate name) or database operation fails.
 */
async function addCategory(categoryInput) {
    if (!categoryInput || !categoryInput.name) {
        throw new Error("Category name is required.");
    }
    const categoryName = categoryInput.name.trim();
    if (categoryName === "") {
        throw new Error("Category name cannot be empty.");
    }

    // Check for duplicate category name
    const existingCategory = db.exec("SELECT id FROM categories WHERE name = ?", [categoryName]);
    if (existingCategory.length > 0) {
        throw new Error(`Category with name '${categoryName}' already exists.`);
    }

    const id = uuidv4();
    db.run("INSERT INTO categories (id, name) VALUES (?, ?)", [id, categoryName]);
    await saveDatabaseToIndexedDB();
    return { id, name: categoryName };
}

/**
 * Retrieves all categories from the database.
 * @returns {Promise<Category[]>} A Promise that resolves to an array of Category objects.
 */
async function getCategories() {
    const res = db.exec("SELECT id, name FROM categories");
    if (res.length === 0) {
        return [];
    }
    return res[0].values.map(row => ({
        id: row[0],
        name: row[1]
    }));
}

/**
 * Updates an existing category record.
 * @param {string} id - The UUID of the category to update.
 * @param {Partial<CategoryInput>} updates - An object containing the fields to update, conforming to Partial<CategoryInput>.
 * @returns {Promise<Category>} A Promise that resolves to the updated Category object.
 * @throws {Error} If category not found, validation fails, or database operation fails.
 */
async function updateCategory(id, updates) {
    if (!id) {
        throw new Error("Category ID is required for update.");
    }
    if (!updates || Object.keys(updates).length === 0) {
        throw new Error("No updates provided for category.");
    }

    const currentCategory = db.exec("SELECT id, name FROM categories WHERE id = ?", [id]);
    if (currentCategory.length === 0) {
        throw new Error(`Category with ID '${id}' not found.`);
    }

    let updatedCategoryName = updates.name ? updates.name.trim() : null;

    if (updatedCategoryName !== null && updatedCategoryName === "") {
        throw new Error("Category name cannot be empty.");
    }

    if (updatedCategoryName !== null && updatedCategoryName !== currentCategory[0].values[0][1]) {
        // Check for duplicate name if name is being updated
        const existingCategory = db.exec("SELECT id FROM categories WHERE name = ? AND id != ?", [updatedCategoryName, id]);
        if (existingCategory.length > 0) {
            throw new Error(`Category with name '${updatedCategoryName}' already exists.`);
        }
        db.run("UPDATE categories SET name = ? WHERE id = ?", [updatedCategoryName, id]);
    } else if (updatedCategoryName === null) {
        updatedCategoryName = currentCategory[0].values[0][1]; // Keep existing name if not updated
    }

    await saveDatabaseToIndexedDB();
    return { id, name: updatedCategoryName };
}

/**
 * Deletes a category record from the database.
 * @param {string} id - The UUID of the category to delete.
 * @returns {Promise<void>} A Promise that resolves when the category is successfully deleted.
 * @throws {Error} If category not found or database operation fails.
 */
async function deleteCategory(id) {
    if (!id) {
        throw new Error("Category ID is required for deletion.");
    }

    const res = db.run("DELETE FROM categories WHERE id = ?", [id]);
    if (db.getRowsModified() === 0) {
        throw new Error(`Category with ID '${id}' not found.`);
    }
    await saveDatabaseToIndexedDB();
}

export { addCategory, getCategories, updateCategory, deleteCategory };