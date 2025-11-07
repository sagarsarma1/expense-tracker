import { renderDashboard } from '../src/components/dashboard.js';
import { getExpenses } from '../../backend/src/db/expense-repository.js';
import { getCategories } from '../../backend/src/db/category-repository.js';
import { Chart } from 'chart.js';

jest.mock('../../backend/src/db/expense-repository.js', () => ({
    getExpenses: jest.fn(),
}));

jest.mock('../../backend/src/db/category-repository.js', () => ({
    getCategories: jest.fn(),
}));

// Mock Chart.js to prevent actual chart rendering in tests
jest.mock('chart.js', () => ({
    Chart: jest.fn(() => ({
        destroy: jest.fn(),
    })),
    registerables: [],
    register: jest.fn(), // Add mock for register
}));

describe('Dashboard', () => {
    let container;
    const mockCategories = [
        { id: 'cat1', name: 'Food' },
        { id: 'cat2', name: 'Transport' },
    ];
    const mockExpenses = [
        { id: 'exp1', amount: 50.00, date: '2025-01-01', category_id: 'cat1', category_name: 'Food', payment_method: 'Cash', description: 'Lunch' },
        { id: 'exp2', amount: 25.50, date: '2025-01-05', category_id: 'cat2', category_name: 'Transport', payment_method: 'Card', description: 'Bus fare' },
        { id: 'exp3', amount: 75.00, date: '2025-01-10', category_id: 'cat1', category_name: 'Food', payment_method: 'Credit Card', description: 'Dinner' },
        { id: 'exp4', amount: 30.00, date: '2025-02-01', category_id: 'cat1', category_name: 'Food', payment_method: 'Cash', description: 'Breakfast' },
    ];

    beforeEach(() => {
        container = document.createElement('div');
        document.body.appendChild(container);
        jest.clearAllMocks();

        getCategories.mockResolvedValue(mockCategories);
        getExpenses.mockResolvedValue(mockExpenses);
    });

    afterEach(() => {
        document.body.removeChild(container);
    });

    test('should render the dashboard UI correctly', async () => {
        await renderDashboard(container);

        expect(container.querySelector('h2').textContent).toBe('Expense Dashboard');
        expect(container.querySelector('#category-pie-chart')).not.toBeNull();
        expect(container.querySelector('#monthly-line-chart')).not.toBeNull();
    });

    test('should display "No expenses to display" if no expenses are returned', async () => {
        getExpenses.mockResolvedValueOnce([]);
        await renderDashboard(container);

        expect(container.querySelector('p').textContent).toBe('No expenses to display on the dashboard yet.');
        expect(container.querySelector('#category-pie-chart')).toBeNull(); // Charts should not be rendered
    });

    test('should create a pie chart for expenses by category', async () => {
        await renderDashboard(container);

        expect(Chart).toHaveBeenCalledTimes(2); // One for pie, one for line
        const pieChartCall = Chart.mock.calls[0][1]; // First call, second argument (data)
        expect(pieChartCall.type).toBe('pie');
        expect(pieChartCall.data.labels).toEqual(['Food', 'Transport']);
        expect(pieChartCall.data.datasets[0].data).toEqual([125, 25.5]); // 50+75 for Food
    });

    test('should create a line chart for monthly expense trends', async () => {
        await renderDashboard(container);

        expect(Chart).toHaveBeenCalledTimes(2); // One for pie, one for line
        const lineChartCall = Chart.mock.calls[1][1]; // Second call, second argument (data)
        expect(lineChartCall.type).toBe('line');
        expect(lineChartCall.data.labels).toEqual(['2025-01', '2025-02']);
        expect(lineChartCall.data.datasets[0].data).toEqual([150.5, 30]); // 50+25.5+75 for Jan, 30 for Feb
    });
});