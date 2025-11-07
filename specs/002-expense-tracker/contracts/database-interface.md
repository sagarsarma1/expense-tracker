# Database Interface Contracts

This document defines the interfaces for interacting with the in-browser SQLite database via `sql.js`. These contracts represent the expected functions and data structures for managing expenses and categories within the application.

## Data Structures

### `ExpenseInput`
Represents the data required to create or update an expense.
- `amount`: `number` (Required, positive)
- `date`: `string` (Required, ISO 8601 format, past or present)
- `category_id`: `string` (Required, UUID of the category)
- `payment_method`: `string` (Required, e.g., "Credit Card", "Cash", "Bank Transfer")
- `description`: `string` (Optional)

### `Expense`
Represents a stored expense record, including its unique identifier and resolved category name.
- `id`: `string` (UUID)
- `amount`: `number`
- `date`: `string` (ISO 8601 format)
- `category_id`: `string` (UUID of the category)
- `category_name`: `string` (Name of the category)
- `payment_method`: `string`
- `description`: `string` (Optional)

### `ExpenseFilters`
Represents optional criteria for filtering expenses.
- `startDate`: `string` (Optional, ISO 8601 format)
- `endDate`: `string` (Optional, ISO 8601 format)
- `category_id`: `string` (Optional, UUID of the category)
- `minAmount`: `number` (Optional)
- `maxAmount`: `number` (Optional)

### `CategoryInput`
Represents the data required to create or update a category.
- `name`: `string` (Required, unique)

### `Category`
Represents a stored category record, including its unique identifier.
- `id`: `string` (UUID)
- `name`: `string`

## Functions

### `addExpense(expense: ExpenseInput): Promise<Expense>`
Adds a new expense record to the database.
- **Parameters**:
    - `expense`: An object conforming to the `ExpenseInput` structure.
- **Returns**: A Promise that resolves to the newly created `Expense` object.
- **Throws**: Error if validation fails or database operation fails.

### `getExpenses(filters?: ExpenseFilters): Promise<Expense[]>`
Retrieves a list of expenses from the database, optionally filtered.
- **Parameters**:
    - `filters`: An optional object conforming to the `ExpenseFilters` structure.
- **Returns**: A Promise that resolves to an array of `Expense` objects.

### `updateExpense(id: string, updates: Partial<ExpenseInput>): Promise<Expense>`
Updates an existing expense record.
- **Parameters**:
    - `id`: The UUID of the expense to update.
    - `updates`: An object containing the fields to update, conforming to `Partial<ExpenseInput>`.
- **Returns**: A Promise that resolves to the updated `Expense` object.
- **Throws**: Error if expense not found, validation fails, or database operation fails.

### `deleteExpense(id: string): Promise<void>`
Deletes an expense record from the database.
- **Parameters**:
    - `id`: The UUID of the expense to delete.
- **Returns**: A Promise that resolves when the expense is successfully deleted.
- **Throws**: Error if expense not found or database operation fails.

### `addCategory(category: CategoryInput): Promise<Category>`
Adds a new category record to the database.
- **Parameters**:
    - `category`: An object conforming to the `CategoryInput` structure.
- **Returns**: A Promise that resolves to the newly created `Category` object.
- **Throws**: Error if validation fails (e.g., duplicate name) or database operation fails.

### `getCategories(): Promise<Category[]>`
Retrieves all categories from the database.
- **Parameters**: None.
- **Returns**: A Promise that resolves to an array of `Category` objects.

### `updateCategory(id: string, updates: Partial<CategoryInput>): Promise<Category>`
Updates an existing category record.
- **Parameters**:
    - `id`: The UUID of the category to update.
    - `updates`: An object containing the fields to update, conforming to `Partial<CategoryInput>`.
- **Returns**: A Promise that resolves to the updated `Category` object.
- **Throws**: Error if category not found, validation fails, or database operation fails.

### `deleteCategory(id: string): Promise<void>`
Deletes a category record from the database.
- **Parameters**:
    - `id`: The UUID of the category to delete.
- **Returns**: A Promise that resolves when the category is successfully deleted.
- **Throws**: Error if category not found or database operation fails.