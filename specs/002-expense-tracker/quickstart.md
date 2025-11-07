# Quickstart Guide: Expense Tracker Application

This guide provides a quick overview of how to get started with the Expense Tracker application.

## 1. Setup

The application is a web-based frontend that runs in your browser. There is no complex backend setup required.

### Prerequisites

- A modern web browser (Chrome, Firefox, Edge, Safari).
- Node.js and npm (or yarn) installed for development.

### Installation (for developers)

1.  **Clone the repository**:
    ```bash
    git clone [repository-url]
    cd expense-tracker
    ```
2.  **Install dependencies**:
    ```bash
    npm install
    # or
    yarn install
    ```
3.  **Start the development server**:
    ```bash
    npm run dev
    # or
    yarn dev
    ```
    This will typically start the application at `http://localhost:5173` (or another port if 5173 is in use).

## 2. Using the Application

### Recording an Expense

1.  Navigate to the "Record Expense" section (or similar).
2.  Enter the `Amount` of the expense.
3.  Select the `Date` of the expense.
4.  Choose a `Category` from the dropdown list (e.g., Food, Transport).
5.  Select the `Payment Method` (e.g., Credit Card, Cash).
6.  (Optional) Add a `Description` for the expense.
7.  Click "Save" or "Add Expense".

### Viewing and Filtering Expenses

1.  Go to the "View Expenses" section.
2.  You will see a list of all your recorded expenses.
3.  To filter:
    -   **By Date Range**: Select a start and end date.
    -   **By Category**: Choose a specific category from the dropdown.
    -   **By Amount**: Enter a minimum or maximum amount.
4.  Click "Apply Filters" to see the filtered results.

### Analyzing Expenses

1.  Visit the "Dashboard" or "Summary" section.
2.  Here you will find visual summaries (charts and graphs) of your spending habits, categorized by category and over time.

## 3. Data Storage

All your expense data is stored locally in your browser's IndexedDB using `sql.js`. This means your data is private and not sent to any external servers. However, clearing your browser's site data for this application will delete your expenses.