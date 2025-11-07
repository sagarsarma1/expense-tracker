import { renderCategoryManagement } from '../src/components/category-management.js';
import { addCategory, getCategories, updateCategory, deleteCategory } from '../../backend/src/db/category-repository.js';

jest.mock('../../backend/src/db/category-repository.js', () => ({
    addCategory: jest.fn(),
    getCategories: jest.fn(),
    updateCategory: jest.fn(),
    deleteCategory: jest.fn(),
}));

describe('Category Management', () => {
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

    test('should render the category management UI correctly', async () => {
        await renderCategoryManagement(container);

        expect(container.querySelector('h2').textContent).toBe('Manage Categories');
        expect(container.querySelector('#category-name')).not.toBeNull();
        expect(container.querySelector('#add-category-submit-btn').textContent).toBe('Add Category');
        expect(container.querySelector('#category-list')).not.toBeNull();
    });

    test('should load existing categories into the list', async () => {
        await renderCategoryManagement(container);

        const categoryItems = container.querySelectorAll('#category-list li');
        expect(categoryItems.length).toBe(2);
        expect(categoryItems[0].querySelector('span').textContent).toBe('Food');
        expect(categoryItems[1].querySelector('span').textContent).toBe('Transport');
    });

    test('should display "No categories added yet" if no categories are returned', async () => {
        getCategories.mockResolvedValueOnce([]);
        await renderCategoryManagement(container);

        expect(container.querySelector('#category-list p').textContent).toBe('No categories added yet.');
    });

    test('should call addCategory with correct data on form submission', async () => {
        await renderCategoryManagement(container);

        const categoryNameInput = container.querySelector('#category-name');
        categoryNameInput.value = 'New Category';

        addCategory.mockResolvedValueOnce({ id: 'new-cat', name: 'New Category' });

        const form = container.querySelector('#category-form');
        form.dispatchEvent(new Event('submit', { bubbles: true }));

        await new Promise(process.nextTick); // Wait for async operations

        expect(addCategory).toHaveBeenCalledWith({ name: 'New Category' });
        expect(categoryNameInput.value).toBe(''); // Form should reset
        expect(getCategories).toHaveBeenCalledTimes(2); // Initial load + after add
    });

    test('should show an alert if addCategory fails', async () => {
        await renderCategoryManagement(container);

        const categoryNameInput = container.querySelector('#category-name');
        categoryNameInput.value = 'Failing Category';

        const errorMessage = 'Category already exists.';
        addCategory.mockRejectedValueOnce(new Error(errorMessage));

        const alertMock = jest.spyOn(window, 'alert').mockImplementation(() => {});

        const form = container.querySelector('#category-form');
        form.dispatchEvent(new Event('submit', { bubbles: true }));

        await new Promise(process.nextTick); // Wait for async operations

        expect(alertMock).toHaveBeenCalledWith(`Error: ${errorMessage}`);
        alertMock.mockRestore();
    });

    test('should switch to edit mode when edit button is clicked', async () => {
        await renderCategoryManagement(container);

        const editButton = container.querySelector('.edit-category-btn');
        editButton.click();

        const categoryNameInput = container.querySelector('#category-name');
        const addCategorySubmitBtn = container.querySelector('#add-category-submit-btn');
        const updateCategorySubmitBtn = container.querySelector('#update-category-submit-btn');
        const cancelEditBtn = container.querySelector('#cancel-edit-btn');

        expect(categoryNameInput.value).toBe('Food');
        expect(addCategorySubmitBtn.style.display).toBe('none');
        expect(updateCategorySubmitBtn.style.display).toBe('inline-block');
        expect(cancelEditBtn.style.display).toBe('inline-block');
    });

    test('should call updateCategory with correct data on update submission', async () => {
        await renderCategoryManagement(container);

        const editButton = container.querySelector('.edit-category-btn');
        editButton.click();

        const categoryNameInput = container.querySelector('#category-name');
        categoryNameInput.value = 'Updated Food';

        updateCategory.mockResolvedValueOnce({ id: 'cat1', name: 'Updated Food' });

        const updateSubmitBtn = container.querySelector('#update-category-submit-btn');
        updateSubmitBtn.click(); // Simulate form submission in edit mode

        await new Promise(process.nextTick); // Wait for async operations

        expect(updateCategory).toHaveBeenCalledWith('cat1', { name: 'Updated Food' });
        expect(categoryNameInput.value).toBe(''); // Form should reset
        expect(getCategories).toHaveBeenCalledTimes(2); // Initial load + after update
    });

    test('should call deleteCategory when delete button is clicked', async () => {
        await renderCategoryManagement(container);

        const deleteButton = container.querySelector('.delete-category-btn');
        deleteCategory.mockResolvedValueOnce(); // Simulate successful deletion

        const confirmMock = jest.spyOn(window, 'confirm').mockReturnValue(true);
        const alertMock = jest.spyOn(window, 'alert').mockImplementation(() => {});

        deleteButton.click();

        await new Promise(process.nextTick); // Wait for async operations

        expect(confirmMock).toHaveBeenCalledWith('Are you sure you want to delete this category?');
        expect(deleteCategory).toHaveBeenCalledWith('cat1');
        expect(alertMock).toHaveBeenCalledWith('Category deleted successfully!');
        expect(getCategories).toHaveBeenCalledTimes(2); // Initial load + after delete

        confirmMock.mockRestore();
        alertMock.mockRestore();
    });
});