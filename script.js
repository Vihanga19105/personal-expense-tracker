
// =====================================
// 1. Select HTML Elements
// =====================================

const transactionForm = document.getElementById("transaction-form");

const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");

const totalBalance = document.getElementById("total-balance");
const totalIncome = document.getElementById("total-income");
const totalExpenses = document.getElementById("total-expenses");

const transactionList = document.getElementById("transaction-list");
const submitBtn = document.getElementById("submit-btn");

const searchInput = document.getElementById("search");
const filterType = document.getElementById("filter-type");
const chartCanvas = document.getElementById("expense-chart");


// =====================================
// 2. Application Data
// =====================================

const STORAGE_KEY = "spendwise_transactions";

let transactions = [];
let editingId = null;
let nextId = 1;
let expenseChart = null;


// =====================================
// 3. Local Storage
// =====================================

function saveTransactions() {

    try {

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(transactions)
        );

    } catch (error) {

        console.error("Error saving transactions:", error);

        alert("Changes are visible but could not be saved to browser storage.");

    }

}


function loadTransactions() {

    try {

        const savedData = localStorage.getItem(STORAGE_KEY);

        if (savedData === null) return;

        const parsedData = JSON.parse(savedData);

        if (
            !Array.isArray(parsedData) ||
            !parsedData.every(t =>
                t &&
                Number.isSafeInteger(t.id) &&
                t.id > 0 &&
                typeof t.description === "string" &&
                Number.isSafeInteger(t.amount) &&
                t.amount > 0 &&
                ["income", "expense"].includes(t.type) &&
                typeof t.category === "string" &&
                typeof t.date === "string"
            ) ||
            new Set(parsedData.map(t => t.id)).size !== parsedData.length
        ) {
            throw new Error("Invalid transaction data.");
        }

        transactions = parsedData;

        nextId = transactions.reduce(
            (max, t) => Math.max(max, t.id),
            0
        ) + 1;

    } catch (error) {

        console.error("Error loading transactions:", error);

        alert("Saved transactions could not be loaded.");

    }

}


// =====================================
// 4. Helper Functions
// =====================================

function formatCurrency(cents) {

    return "Rs. " + (cents / 100).toLocaleString("en-LK", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });

}


// Set Today's Date

function setTodayDate() {

    const today = new Date();

    const year = today.getFullYear();

    const month = String(
        today.getMonth() + 1
    ).padStart(2, "0");

    const day = String(
        today.getDate()
    ).padStart(2, "0");

    dateInput.value = `${year}-${month}-${day}`;

}


// Reset Transaction Form

function resetForm() {

    transactionForm.reset();

    editingId = null;

    submitBtn.textContent = "Add Transaction";

    setTodayDate();

}


// =====================================
// 5. Add or Update Transaction
// =====================================

transactionForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const description = descriptionInput.value.trim();

    // Store money as integer cents

    const amount = Math.round(
        Number(amountInput.value) * 100
    );

    const type = typeInput.value;
    const category = categoryInput.value;
    const date = dateInput.value;


    // Input Validation

    if (
        !description ||
        !Number.isSafeInteger(amount) ||
        amount <= 0 ||
        !category ||
        !date ||
        !["income", "expense"].includes(type)
    ) {

        alert("Please enter valid transaction details.");

        return;

    }


    // Add New Transaction

    if (editingId === null) {

        transactions.push({

            id: nextId++,
            description,
            amount,
            type,
            category,
            date

        });

    } else {

        // Update Existing Transaction

        const transaction = transactions.find(
            t => t.id === editingId
        );

        if (transaction) {

            Object.assign(transaction, {
                description,
                amount,
                type,
                category,
                date
            });

        }

    }

    saveTransactions();

    resetForm();

    updateDashboard();

});


// =====================================
// 6. Calculate Summary
// =====================================

function updateSummary() {

    const income = transactions

        .filter(t => t.type === "income")

        .reduce(
            (sum, t) => sum + t.amount,
            0
        );


    const expenses = transactions

        .filter(t => t.type === "expense")

        .reduce(
            (sum, t) => sum + t.amount,
            0
        );


    const balance = income - expenses;


    totalIncome.textContent = formatCurrency(income);

    totalExpenses.textContent = formatCurrency(expenses);

    totalBalance.textContent = formatCurrency(balance);

}


// =====================================
// 7. Search and Filter Transactions
// =====================================

function getFilteredTransactions() {

    const searchText = searchInput.value.trim().toLowerCase();

    const selectedType = filterType.value;


    return transactions.filter(t => {

        const matchesSearch =

            t.description.toLowerCase().includes(searchText) ||

            t.category.toLowerCase().includes(searchText);


        const matchesType =

            selectedType === "all" ||

            t.type === selectedType;


        return matchesSearch && matchesType;

    });

}


// Search Event Listener

searchInput.addEventListener("input", renderTransactions);


// Filter Event Listener

filterType.addEventListener("change", renderTransactions);


// =====================================
// 8. Display Transactions
// =====================================

function createCell(row, value, className = "") {

    const cell = document.createElement("td");

    cell.textContent = value;

    cell.className = className;

    row.appendChild(cell);

    return cell;

}


function renderTransactions() {

    transactionList.innerHTML = "";

    const filteredTransactions = getFilteredTransactions();


    // Empty Transaction List

    if (filteredTransactions.length === 0) {

        const row = document.createElement("tr");

        const cell = createCell(

            row,

            transactions.length === 0

                ? "No transactions available."

                : "No matching transactions found.",

            "empty-message"

        );

        cell.colSpan = 6;

        transactionList.appendChild(row);

        return;

    }


    filteredTransactions.forEach(transaction => {

        const row = document.createElement("tr");


        // Description and Category

        createCell(row, transaction.description);

        createCell(row, transaction.category);


        // Transaction Type Badge

        const typeCell = createCell(row, "");

        const badge = document.createElement("span");

        badge.textContent =

            transaction.type === "income"

                ? "Income"

                : "Expense";


        badge.className =

            "type-badge " + transaction.type + "-badge";


        typeCell.appendChild(badge);


        // Transaction Amount

        const sign = transaction.type === "income" ? "+" : "-";

        createCell(

            row,

            sign + formatCurrency(transaction.amount),

            transaction.type + "-text"

        );


        // Transaction Date

        createCell(row, transaction.date);


        // Action Buttons

        const actionCell = createCell(row, "");

        const buttons = document.createElement("div");

        buttons.className = "action-buttons";


        // Edit Button

        const editBtn = document.createElement("button");

        editBtn.type = "button";

        editBtn.textContent = "Edit";

        editBtn.className = "edit-btn";


        editBtn.addEventListener("click", () => {

            editTransaction(transaction.id);

        });


        // Delete Button

        const deleteBtn = document.createElement("button");

        deleteBtn.type = "button";

        deleteBtn.textContent = "Delete";

        deleteBtn.className = "delete-btn";


        deleteBtn.addEventListener("click", () => {

            deleteTransaction(transaction.id);

        });


        buttons.append(editBtn, deleteBtn);

        actionCell.appendChild(buttons);

        transactionList.appendChild(row);

    });

}


// =====================================
// 9. Edit Transaction
// =====================================

function editTransaction(id) {

    const transaction = transactions.find(

        t => t.id === id

    );

    if (!transaction) return;


    descriptionInput.value = transaction.description;

    amountInput.value = transaction.amount / 100;

    typeInput.value = transaction.type;

    categoryInput.value = transaction.category;

    dateInput.value = transaction.date;


    editingId = id;

    submitBtn.textContent = "Update Transaction";


    document.getElementById("add-transaction").scrollIntoView({

        behavior: "smooth"

    });


    descriptionInput.focus({

        preventScroll: true

    });

}


// =====================================
// 10. Delete Transaction
// =====================================

function deleteTransaction(id) {

    const confirmed = confirm(

        "Are you sure you want to delete this transaction?"

    );

    if (!confirmed) return;


    transactions = transactions.filter(

        t => t.id !== id

    );


    if (editingId === id) {

        resetForm();

    }


    saveTransactions();

    updateDashboard();

}


// =====================================
// 11. Expense Breakdown Chart
// =====================================

function updateChart() {

    // Check whether Chart.js is available

    if (typeof Chart === "undefined") {

        if (!document.getElementById("chart-message")) {

            const message = document.createElement("p");

            message.id = "chart-message";

            message.textContent =
                "Chart unavailable. Check your internet connection and refresh.";

            chartCanvas.hidden = true;

            chartCanvas.parentElement.appendChild(message);

        }

        return;

    }


    // Group Expenses by Category

    const expenseCategories = new Map();


    transactions

        .filter(t => t.type === "expense")

        .forEach(t => {

            expenseCategories.set(

                t.category,

                (expenseCategories.get(t.category) || 0) + t.amount

            );

        });


    // Prepare Chart Data

    const hasExpenses = expenseCategories.size > 0;


    const labels = hasExpenses

        ? [...expenseCategories.keys()]

        : ["No expenses yet"];


    const values = hasExpenses

        ? [...expenseCategories.values()]

        : [1];


    // Chart Colours

    const palette = [

        "#7c3aed",
        "#14b8a6",
        "#f59e0b",
        "#ef4444",
        "#3b82f6",
        "#ec4899",
        "#22c55e",
        "#6366f1",
        "#64748b",
        "#a16207"

    ];


    const colors = hasExpenses

        ? labels.map((_, i) => palette[i % palette.length])

        : ["#e2e8f0"];


    const dataset = {

        data: values,

        backgroundColor: colors,

        borderWidth: 2,

        borderColor: "#ffffff"

    };


    // Update Existing Chart

    if (expenseChart) {

        expenseChart.data.labels = labels;

        expenseChart.data.datasets[0] = dataset;

        expenseChart.options.plugins.tooltip.enabled = hasExpenses;

        expenseChart.update();

        return;

    }


    // Create New Doughnut Chart

    expenseChart = new Chart(chartCanvas, {

        type: "doughnut",

        data: {

            labels: labels,

            datasets: [dataset]

        },

        options: {

            responsive: true,

            maintainAspectRatio: false,

            cutout: "65%",

            plugins: {

                legend: {

                    position: "bottom"

                },

                tooltip: {

                    enabled: hasExpenses,

                    callbacks: {

                        label: context =>

                            context.label + ": " +

                            formatCurrency(context.parsed)

                    }

                }

            }

        }

    });

}


// =====================================
// 12. Update Dashboard
// =====================================

function updateDashboard() {

    updateSummary();

    renderTransactions();

    updateChart();

}


// =====================================
// 13. Initialize Application
// =====================================

loadTransactions();

setTodayDate();

updateDashboard();
