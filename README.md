# Expense Tracker Application

This is a simple, client-side expense tracker application built with Vanilla JavaScript, HTML, CSS, and Vite. It uses `sql.js` to provide an in-browser SQLite database for local data storage.

## Features

- Record expenses with details like amount, date, category, payment method, and description.
- Manage categories (add, edit, delete).
- View a list of all expenses with filtering options (date range, category, amount).
- Dashboard with visual summaries (pie chart for categories, line graph for monthly trends).
- Responsive and accessible user interface.

## Technologies Used

- **Frontend**: Vanilla JavaScript, HTML, CSS
- **Build Tool**: Vite
- **Database**: SQLite (in-browser via `sql.js`)
- **Charting**: Chart.js
- **Testing**: Jest

## Project Structure

```
.
├── backend/
│   └── src/
│       └── db/ # For sql.js setup and data access logic (category-repository.js, expense-repository.js, db.js)
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/ # UI components (expense-form.js, category-management.js, expense-list.js, dashboard.js)
│   │   ├── pages/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── main.js # Main application entry point
│   │   └── style.css # Global styles
│   └── index.html # Frontend entry point
├── tests/ # For integration tests (integration.test.js)
├── .gitignore
├── package.json
├── vite.config.js
├── jest.config.js
├── jest.setup.js
└── README.md # This file
```

## Setup and Installation (for Developers)

1.  **Clone the repository**:
    ```bash
    git clone [repository-url]
    cd expense-tracker
    ```

2.  **Install dependencies**:
    ```bash
    npm install
    ```

3.  **Start the development server**:
    ```bash
    npm run dev
    ```
    This will typically start the application at `http://localhost:5173` (or another port if 5173 is in use). Open this URL in your browser to use the application.

## Running Tests

To run the unit and integration tests:

```bash
npm test
```

## Usage

### Recording an Expense

1.  Navigate to the "Record Expense" section.
2.  Fill in the details: Amount, Date, Category, Payment Method, and an optional Description.
3.  Click "Add Expense".

### Managing Categories

1.  Navigate to the "Manage Categories" section.
2.  You can add new categories, edit existing ones, or delete them.

### Viewing and Filtering Expenses

1.  Go to the "View Expenses" section.
2.  You can filter expenses by date range, category, and amount.
3.  Click "Apply Filters" to see the filtered results, or "Clear Filters" to reset.

### Analyzing Expenses

1.  Visit the "Dashboard" section.
2.  View visual summaries of your spending, including a pie chart by category and a line graph of monthly trends.

## Data Storage

All your expense data is stored locally in your browser's IndexedDB using `sql.js`. Your data is private and not sent to any external servers. However, clearing your browser's site data for this application will delete your expenses.