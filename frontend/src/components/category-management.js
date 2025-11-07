import { addCategory, getCategories, updateCategory, deleteCategory } from '../../../backend/src/db/category-repository.js';

export function renderCategoryManagement(container) {
    container.innerHTML = `
        <h2>Manage Categories</h2>
        <form id="category-form">
            <div>
                <label for="category-name">Category Name:</label>
                <input type="text" id="category-name" required>
            </div>
            <button type="submit" id="add-category-submit-btn">Add Category</button>
            <button type="button" id="update-category-submit-btn" style="display:none;">Update Category</button>
            <button type="button" id="cancel-edit-btn" style="display:none;">Cancel</button>
        </form>
        <h3>Existing Categories</h3>
        <ul id="category-list"></ul>
    `;

    const categoryForm = container.querySelector('#category-form');
    const categoryNameInput = container.querySelector('#category-name');
    const addCategorySubmitBtn = container.querySelector('#add-category-submit-btn');
    const updateCategorySubmitBtn = container.querySelector('#update-category-submit-btn');
    const cancelEditBtn = container.querySelector('#cancel-edit-btn');
    const categoryList = container.querySelector('#category-list');

    let editingCategoryId = null;

    async function loadCategories() {
        const categories = await getCategories();
        categoryList.innerHTML = '';
        if (categories.length === 0) {
            categoryList.innerHTML = '<p>No categories added yet.</p>';
        } else {
            categories.forEach(category => {
                const li = document.createElement('li');
                li.innerHTML = `
                    <span>${category.name}</span>
                    <button data-id="${category.id}" class="edit-category-btn">Edit</button>
                    <button data-id="${category.id}" class="delete-category-btn">Delete</button>
                `;
                categoryList.appendChild(li);
            });

            container.querySelectorAll('.edit-category-btn').forEach(button => {
                button.addEventListener('click', (event) => {
                    const id = event.target.dataset.id;
                    const categoryToEdit = categories.find(cat => cat.id === id);
                    if (categoryToEdit) {
                        categoryNameInput.value = categoryToEdit.name;
                        addCategorySubmitBtn.style.display = 'none';
                        updateCategorySubmitBtn.style.display = 'inline-block';
                        cancelEditBtn.style.display = 'inline-block';
                        editingCategoryId = id;
                    }
                });
            });

            container.querySelectorAll('.delete-category-btn').forEach(button => {
                button.addEventListener('click', async (event) => {
                    const id = event.target.dataset.id;
                    if (confirm('Are you sure you want to delete this category?')) {
                        try {
                            await deleteCategory(id);
                            alert('Category deleted successfully!');
                            loadCategories();
                        } catch (error) {
                            alert(`Error deleting category: ${error.message}`);
                            console.error('Error deleting category:', error);
                        }
                    }
                });
            });
        }
    }

    categoryForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        const name = categoryNameInput.value.trim();

        if (!name) {
            alert('Category name cannot be empty.');
            return;
        }

        try {
            if (editingCategoryId) {
                await updateCategory(editingCategoryId, { name });
                alert('Category updated successfully!');
            } else {
                await addCategory({ name });
                alert('Category added successfully!');
            }
            categoryForm.reset();
            editingCategoryId = null;
            addCategorySubmitBtn.style.display = 'inline-block';
            updateCategorySubmitBtn.style.display = 'none';
            cancelEditBtn.style.display = 'none';
            loadCategories();
        } catch (error) {
            alert(`Error: ${error.message}`);
            console.error('Error managing category:', error);
        }
    });

    cancelEditBtn.addEventListener('click', () => {
        categoryForm.reset();
        editingCategoryId = null;
        addCategorySubmitBtn.style.display = 'inline-block';
        updateCategorySubmitBtn.style.display = 'none';
        cancelEditBtn.style.display = 'none';
    });

    loadCategories();
}