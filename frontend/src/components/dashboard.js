import { Chart, registerables } from 'chart.js';
import { getExpenses } from '../../../backend/src/db/expense-repository.js';
import { getCategories } from '../../../backend/src/db/category-repository.js';

Chart.register(...registerables);

export async function renderDashboard(container) {
    container.innerHTML = `
        <h2>Expense Dashboard</h2>
        <div class="charts-container">
            <div class="chart-card">
                <h3>Expenses by Category</h3>
                <canvas id="category-pie-chart"></canvas>
            </div>
            <div class="chart-card">
                <h3>Monthly Expense Trends</h3>
                <canvas id="monthly-line-chart"></canvas>
            </div>
        </div>
    `;

    const expenses = await getExpenses();
    const categories = await getCategories();

    if (expenses.length === 0) {
        container.innerHTML += '<p>No expenses to display on the dashboard yet.</p>';
        return;
    }

    // Prepare data for Category Pie Chart
    const categoryMap = new Map();
    categories.forEach(cat => categoryMap.set(cat.id, cat.name));

    const expensesByCategory = expenses.reduce((acc, expense) => {
        const categoryName = categoryMap.get(expense.category_id) || 'Uncategorized';
        acc[categoryName] = (acc[categoryName] || 0) + expense.amount;
        return acc;
    }, {});

    new Chart(document.getElementById('category-pie-chart'), {
        type: 'pie',
        data: {
            labels: Object.keys(expensesByCategory),
            datasets: [{
                data: Object.values(expensesByCategory),
                backgroundColor: [
                    '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF', '#FF9F40', '#FFCD56', '#C9CBCF'
                ],
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'top',
                },
                title: {
                    display: false,
                    text: 'Expenses by Category'
                }
            }
        }
    });

    // Prepare data for Monthly Expense Trends Line Chart
    const monthlyExpenses = expenses.reduce((acc, expense) => {
        const month = expense.date.substring(0, 7); // YYYY-MM
        acc[month] = (acc[month] || 0) + expense.amount;
        return acc;
    }, {});

    const sortedMonths = Object.keys(monthlyExpenses).sort();
    const monthlyData = sortedMonths.map(month => monthlyExpenses[month]);

    new Chart(document.getElementById('monthly-line-chart'), {
        type: 'line',
        data: {
            labels: sortedMonths,
            datasets: [{
                label: 'Total Expenses',
                data: monthlyData,
                borderColor: '#36A2EB',
                backgroundColor: 'rgba(54, 162, 235, 0.2)',
                fill: true,
                tension: 0.1
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    display: false,
                },
                title: {
                    display: false,
                    text: 'Monthly Expense Trends'
                }
            },
            scales: {
                x: {
                    title: {
                        display: true,
                        text: 'Month'
                    }
                },
                y: {
                    title: {
                        display: true,
                        text: 'Amount ($)'
                    },
                    beginAtZero: true
                }
            }
        }
    });
}