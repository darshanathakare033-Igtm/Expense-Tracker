const addButton = document.getElementById("addExpenseBtn");

const expenseName = document.getElementById("expenseName");
const expenseAmount = document.getElementById("expenseAmount");
const expenseCategory = document.getElementById("expenseCategory");
const expenseDate = document.getElementById("expenseDate");

const expenseList = document.getElementById("expenseList");
const totalAmount = document.getElementById("totalAmount");
const monthlyTotal = document.getElementById("monthlyTotal");

const categoryFilter = document.getElementById("categoryFilter");
const searchExpense = document.getElementById("searchExpense");

const categorySummary = document.getElementById("categorySummary");
const expenseChart = document.getElementById("expenseChart");

let expenses = [];
let editingExpense = null;


// Load saved expenses

let savedExpenses = localStorage.getItem("expenses");

if (savedExpenses !== null) {
    try {
        expenses = JSON.parse(savedExpenses);

        if (!Array.isArray(expenses)) {
            expenses = [];
        }

    } catch (error) {
        expenses = [];
    }
}


// Save expenses

function saveExpenses() {

    localStorage.setItem("expenses", JSON.stringify(expenses));

}


// Display expenses

function displayExpenses() {

    expenseList.innerHTML = "";

    const selectedCategory = categoryFilter.value;
    const searchText = searchExpense.value.toLowerCase();

    const filteredExpenses = expenses.filter(function(expense) {

        const matchesCategory =
            selectedCategory === "all" ||
            expense.category === selectedCategory;

        const matchesSearch =
            expense.name.toLowerCase().includes(searchText);

        return matchesCategory && matchesSearch;

    });


    filteredExpenses.forEach(function(expense) {

        const li = document.createElement("li");

        const details = document.createElement("span");

        details.textContent =
            expense.name + " - ₹" +
            expense.amount + " - " +
            expense.category + " - " +
            expense.date;

        li.appendChild(details);


        // Edit button

        const editButton = document.createElement("button");

        editButton.textContent = "Edit";

        li.appendChild(editButton);

        editButton.addEventListener("click", function() {

            editingExpense = expense;

            expenseName.value = expense.name;
            expenseAmount.value = expense.amount;
            expenseCategory.value = expense.category;
            expenseDate.value = expense.date;

            addButton.textContent = "Update Expense";

        });


        // Delete button

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";

        li.appendChild(deleteButton);

        deleteButton.addEventListener("click", function() {

            expenses = expenses.filter(function(item) {

                return item !== expense;

            });

            saveExpenses();

            displayExpenses();

        });


        expenseList.appendChild(li);

    });

    updateSummary();

}


// Update totals

function updateSummary() {

    let total = 0;
    let monthTotal = 0;

    const currentMonth = new Date().toISOString().slice(0, 7);

    expenses.forEach(function(expense) {

        total += expense.amount;

        if (expense.date.startsWith(currentMonth)) {

            monthTotal += expense.amount;

        }

    });

    totalAmount.textContent = "₹" + total.toFixed(2);

    monthlyTotal.textContent = "₹" + monthTotal.toFixed(2);


    updateCategorySummary();

    updateChart();

}


// Category-wise spending

function updateCategorySummary() {

    const categoryTotals = {};

    expenses.forEach(function(expense) {

        if (categoryTotals[expense.category] === undefined) {

            categoryTotals[expense.category] = 0;

        }

        categoryTotals[expense.category] += expense.amount;

    });

    categorySummary.innerHTML = "";

    for (let category in categoryTotals) {

        const p = document.createElement("p");

        p.textContent =
            category + ": ₹" +
            categoryTotals[category].toFixed(2);

        categorySummary.appendChild(p);

    }

    if (Object.keys(categoryTotals).length === 0) {

        categorySummary.textContent = "No expenses yet.";

    }

}


// Expense chart

function updateChart() {

    expenseChart.innerHTML = "";

    const categoryTotals = {};

    expenses.forEach(function(expense) {

        if (categoryTotals[expense.category] === undefined) {

            categoryTotals[expense.category] = 0;

        }

        categoryTotals[expense.category] += expense.amount;

    });

    const values = Object.values(categoryTotals);

    const maxAmount = Math.max(...values, 0);

    for (let category in categoryTotals) {

        const row = document.createElement("div");

        row.className = "chart-row";

        const label = document.createElement("div");

        label.className = "chart-label";

        label.textContent =
            category + " - ₹" +
            categoryTotals[category].toFixed(2);

        const background = document.createElement("div");

        background.className = "chart-bar-bg";

        const bar = document.createElement("div");

        bar.className = "chart-bar";

        bar.style.width =
            (categoryTotals[category] / maxAmount * 100) + "%";

        background.appendChild(bar);

        row.appendChild(label);

        row.appendChild(background);

        expenseChart.appendChild(row);

    }

    if (values.length === 0) {

        expenseChart.textContent = "No data to display.";

    }

}


// Add or update expense

addButton.addEventListener("click", function() {

    const name = expenseName.value.trim();

    const amount = Number(expenseAmount.value);

    const category = expenseCategory.value;

    const date = expenseDate.value;


    // Form validation

    if (name === "" || expenseAmount.value === "" ||
        category === "" || date === "") {

        alert("Please fill all the fields!");

        return;

    }

    if (!Number.isFinite(amount) || amount <= 0) {

        alert("Please enter a valid amount greater than zero!");

        return;

    }

    if (date > new Date().toISOString().slice(0, 10)) {

        alert("Future dates are not allowed!");

        return;

    }


    // Edit existing expense

    if (editingExpense !== null) {

        editingExpense.name = name;

        editingExpense.amount = amount;

        editingExpense.category = category;

        editingExpense.date = date;

        editingExpense = null;

        addButton.textContent = "Add Expense";

    }

    // Add new expense

    else {

        const expense = {

            name: name,

            amount: amount,

            category: category,

            date: date

        };

        expenses.push(expense);

    }


    saveExpenses();

    displayExpenses();

    expenseName.value = "";

    expenseAmount.value = "";

    expenseCategory.value = "";

    expenseDate.value = "";

});


// Category filter

categoryFilter.addEventListener("change", function() {

    displayExpenses();

});


// Search expenses

searchExpense.addEventListener("input", function() {

    displayExpenses();

});


// Initial display

displayExpenses();