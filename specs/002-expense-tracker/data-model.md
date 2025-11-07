# Data Model: Expense Tracker Application

## Entities

### Expense
- **Description**: Represents a single financial transaction.
- **Attributes**:
    - `id`: (Primary Key, UUID) Unique identifier for the expense.
    - `amount`: (Numeric, Positive, Required) The monetary value of the expense.
    - `date`: (Date, Past or Present, Required) The date when the expense occurred.
    - `category_id`: (Foreign Key to Category.id, Required) The category to which the expense belongs.
    - `payment_method`: (String, Required) The method used for payment (e.g., Credit Card, Cash, Bank Transfer).
    - `description`: (String, Optional) A brief description of the expense.
- **Validation Rules**:
    - `amount` must be a positive numerical value.
    - `date` must be a valid date, not in the future.

### Category
- **Description**: A classification label for expenses.
- **Attributes**:
    - `id`: (Primary Key, UUID) Unique identifier for the category.
    - `name`: (String, Unique, Required) The name of the category (e.g., Food, Transport, Utilities).
- **Validation Rules**:
    - `name` must be unique.

## Relationships

- An `Expense` belongs to one `Category`.
- A `Category` can have many `Expenses`.