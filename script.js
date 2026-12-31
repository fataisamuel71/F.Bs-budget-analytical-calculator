// ============================================
// FBS BUDGET ANALYTICAL CALCULATOR
// ============================================


// 1. GET HTML ELEMENTS

const budgetForm = document.getElementById("budget-form");

const incomeInput = document.getElementById("income");
const rentInput = document.getElementById("rent-amount");

const currencySelect = document.getElementById("currency");
const entryDropdown = document.getElementById("entry-dropdown");

const addEntryButton = document.getElementById("add-entry");
const clearButton = document.getElementById("clear");

const customCategoryInput = document.getElementById("custom-category-name");
const addCategoryButton = document.getElementById("add-category");

const customExpenseGrid = document.getElementById("custom-expense-grid");

const output = document.getElementById("output");
const budgetSummary = document.getElementById("budget-summary");

const currentYear = document.getElementById("current-year");
// PRINT REPORT ELEMENTS
const budgetTitleInput = document.getElementById("budget-title");
const printReport = document.getElementById("print-report");
const reportTitle = document.getElementById("report-title");
const reportDate = document.getElementById("report-date");
const reportContent = document.getElementById("report-content");
const printYear = document.getElementById("print-year");
const printReportButton = document.getElementById("print-report-button");

// SAVED BUDGET ELEMENTS
const saveBudgetButton = document.getElementById("save-budget-button");
const savedBudgetsList = document.getElementById("saved-budgets-list");

const SAVED_BUDGETS_KEY = "fbs-saved-budgets";

// 2. CONFIGURATION

const defaultCategories = [
    "food",
    "utilities",
    "entertainment"
];

let customCategoryCounter = 0;


// Automatically display the current year
currentYear.textContent = new Date().getFullYear();
printYear.textContent = new Date().getFullYear();


// 3. PREPARE AMOUNT INPUTS

function prepareAmountInput(input) {
    input.type = "text";
    input.inputMode = "decimal";
    input.autocomplete = "off";
}

attachAmountFormatting(incomeInput);
attachAmountFormatting(rentInput);


// 4. AUTOMATIC COMMA FORMATTING

function formatAmountInput(input) {

    const originalValue = input.value;

    const originalCursor = input.selectionStart ?? originalValue.length;

    // Remove commas and unwanted characters
    let rawValue = originalValue.replace(/,/g, "");

    rawValue = rawValue.replace(/[^\d.]/g, "");

    // Allow only one decimal point
    const decimalPosition = rawValue.indexOf(".");

    if (decimalPosition !== -1) {
        rawValue =
            rawValue.slice(0, decimalPosition + 1) +
            rawValue.slice(decimalPosition + 1).replace(/\./g, "");
    }

    // Limit decimal places to two
    const parts = rawValue.split(".");

    let integerPart = parts[0];
    const decimalPart = parts[1];

    // Add commas to the integer portion
    integerPart = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ",");

    let formattedValue = integerPart;

    if (decimalPart !== undefined) {
        formattedValue += "." + decimalPart;
    }

    // Preserve the cursor position
    const charactersBeforeCursor = originalValue
        .slice(0, originalCursor)
        .replace(/,/g, "")
        .replace(/[^\d.]/g, "");

    input.value = formattedValue;

    let newCursor = 0;
    let matchedCharacters = 0;

    while (
        newCursor < formattedValue.length &&
        matchedCharacters < charactersBeforeCursor.length
    ) {
        if (/[\d.]/.test(formattedValue[newCursor])) {
            matchedCharacters++;
        }

        newCursor++;
    }

    input.setSelectionRange(newCursor, newCursor);
}


// Apply comma formatting to an amount input
function attachAmountFormatting(input) {

    prepareAmountInput(input);

    input.addEventListener("input", () => {
        formatAmountInput(input);
    });
}


// 5. CURRENCY FORMATTING

function formatCurrency(amount) {

    const currency = currencySelect.value;

    const locale = currency === "NGN" ? "en-NG" : "en-US";

    return new Intl.NumberFormat(locale, {
        style: "currency",
        currency: currency,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(amount);
}


// 6. ADD EXPENSE ENTRIES

function addEntry() {

    const category = entryDropdown.value;

    const targetCard = document.getElementById(category);

    if (!targetCard) {
        return;
    }

    const targetContainer = targetCard.querySelector(".input-container");

    if (!targetContainer) {
        return;
    }

    const entryNumber =
        targetContainer.querySelectorAll(".expense-entry").length + 1;

    // Create expense wrapper
    const expenseEntry = document.createElement("div");

    expenseEntry.className = "expense-entry";

    // Expense name label
    const nameLabel = document.createElement("label");

    nameLabel.htmlFor = `${category}-${entryNumber}-name`;

    nameLabel.textContent = `Expense ${entryNumber} Name`;

    // Expense name input
    const nameInput = document.createElement("input");

    nameInput.type = "text";

    nameInput.id = `${category}-${entryNumber}-name`;

    nameInput.placeholder = "e.g. Groceries";

    // Expense amount label
    const amountLabel = document.createElement("label");

    amountLabel.htmlFor = `${category}-${entryNumber}-amount`;

    amountLabel.textContent = `Expense ${entryNumber} Amount`;

    // Expense amount input
    const amountInput = document.createElement("input");

amountInput.id = `${category}-${entryNumber}-amount`;

amountInput.className = "amount-input";

amountInput.placeholder = "Enter amount";

attachAmountFormatting(amountInput);
    // Add elements to expense wrapper
    expenseEntry.append(
        nameLabel,
        nameInput,
        amountLabel,
        amountInput
    );

    // Add expense to its category
    targetContainer.appendChild(expenseEntry);
}


// 7. CREATE CUSTOM EXPENSE CATEGORIES

function addCustomCategory() {

    const categoryName = customCategoryInput.value.trim();

    if (!categoryName) {
        alert("Please enter a category name.");
        customCategoryInput.focus();
        return;
    }

    // Check for duplicate category names
    const existingCategories = Array.from(
        document.querySelectorAll(".expense-card legend")
    );

    const duplicateCategory = existingCategories.some(legend => {
        return legend.textContent.trim().toLowerCase() ===
            categoryName.toLowerCase();
    });

    if (duplicateCategory) {
        alert("This category already exists. Please choose another name.");
        customCategoryInput.focus();
        return;
    }

    // Generate a unique category ID
    customCategoryCounter++;

    const categoryId = `custom-category-${customCategoryCounter}`;

    // Create the expense card
    const categoryCard = document.createElement("fieldset");

    categoryCard.className = "expense-card";

    categoryCard.id = categoryId;

    // Category title
    const legend = document.createElement("legend");

    legend.textContent = categoryName;

    // Category description
    const description = document.createElement("p");

    description.className = "expense-description";

    description.textContent = "Your custom expense category.";

    // Container for expense entries
    const inputContainer = document.createElement("div");

    inputContainer.className = "input-container";

    // Add elements to the card
    categoryCard.append(
        legend,
        description,
        inputContainer
    );

    // Display the new category
    customExpenseGrid.appendChild(categoryCard);

    // Add the new category to the expense dropdown
    const option = document.createElement("option");

    option.value = categoryId;

    option.textContent = categoryName;

    entryDropdown.appendChild(option);

    // Automatically select the newly created category
    entryDropdown.value = categoryId;

    // Clear the category name field
    customCategoryInput.value = "";

    customCategoryInput.focus();
}


// 8. VALIDATE AMOUNT INPUTS

function getAmount(input, required = false) {

    const value = input.value.trim().replace(/,/g, "");

    if (value === "") {

        if (required) {
            throw new Error("Please enter your monthly income.");
        }

        return 0;
    }

    // Accept numbers with up to two decimal places
    const validNumber = /^\d+(\.\d{1,2})?$/;

    if (!validNumber.test(value)) {

        throw new Error(
            "Please enter a valid amount with no more than two decimal places."
        );
    }

    const amount = Number(value);

    if (!Number.isFinite(amount) || amount < 0) {

        throw new Error("Amounts cannot be negative.");
    }

    return amount;
}


// 9. CALCULATE CATEGORY EXPENSES

function getCategoryTotal(category) {

    const amountInputs = document.querySelectorAll(
        `#${category} .input-container input.amount-input`
    );

    let total = 0;

    amountInputs.forEach(input => {

        total += getAmount(input);

    });

    return total;
}

// ============================================
// GENERATE DETAILED PRINT REPORT
// ============================================

function buildPrintReport(income, expenses, remaining) {

    // Set the report heading
    reportTitle.textContent = budgetTitleInput.value.trim();

    // Set the report date
    reportDate.textContent = `Prepared on: ${
        new Intl.DateTimeFormat("en-NG", {
            dateStyle: "long"
        }).format(new Date())
    }`;

    // Clear previous report content
    reportContent.replaceChildren();

    // Create the expense table
    const table = document.createElement("table");

    const tableHead = document.createElement("thead");
    const headerRow = document.createElement("tr");

    ["Category", "Expense Description", "Amount"].forEach(title => {
        const heading = document.createElement("th");
        heading.textContent = title;
        headerRow.appendChild(heading);
    });

    tableHead.appendChild(headerRow);
    table.appendChild(tableHead);

    const tableBody = document.createElement("tbody");

    // Helper function for adding report rows
    function addReportRow(category, description, amount) {

        const row = document.createElement("tr");

        const categoryCell = document.createElement("td");
        categoryCell.textContent = category;

        const descriptionCell = document.createElement("td");
        descriptionCell.textContent = description;

        const amountCell = document.createElement("td");
        amountCell.textContent = formatCurrency(amount);

        row.append(categoryCell, descriptionCell, amountCell);
        tableBody.appendChild(row);
    }

    // Add rent
    const rent = getAmount(rentInput);

    if (rent > 0) {
        addReportRow("Housing", "Rent", rent);
    }

    // Add default and custom expense categories
    const allCategories = [
        ...defaultCategories,
        ...Array.from(customExpenseGrid.querySelectorAll(".expense-card"))
            .map(card => card.id)
    ];

    allCategories.forEach(categoryId => {

        const categoryCard = document.getElementById(categoryId);

        if (!categoryCard) return;

        const categoryName = categoryCard.querySelector("legend").textContent;

        const entries = categoryCard.querySelectorAll(".expense-entry");

        entries.forEach(entry => {

            const nameInput = entry.querySelector('input[type="text"]:not(.amount-input)');
            const amountInput = entry.querySelector(".amount-input");

            if (!amountInput) return;

            const amount = getAmount(amountInput);

            if (amount > 0) {
                const description = nameInput.value.trim() || "Unspecified expense";

                addReportRow(categoryName, description, amount);
            }
        });
    });

    table.appendChild(tableBody);
    reportContent.appendChild(table);

    // Create financial summary
    const summary = document.createElement("div");

    const summaryItems = [
        ["Total Income", income],
        ["Total Expenses", expenses],
        [remaining >= 0 ? "Remaining Balance" : "Budget Deficit",
            Math.abs(remaining)]
    ];

    summaryItems.forEach(([label, amount]) => {

        const paragraph = document.createElement("p");

        const strong = document.createElement("strong");
        strong.textContent = `${label}: `;

        paragraph.append(strong, document.createTextNode(formatCurrency(amount)));

        summary.appendChild(paragraph);
    });

    reportContent.appendChild(summary);
}

// 10. DISPLAY ERROR MESSAGES

function showError(message) {

    budgetSummary.replaceChildren();

    const errorMessage = document.createElement("p");

    errorMessage.className = "summary-result deficit";

    errorMessage.textContent = message;

    budgetSummary.appendChild(errorMessage);

    output.classList.remove("hide");
}


// 11. DISPLAY FINANCIAL SUMMARY

function displaySummary(income, expenses, remaining) {

    budgetSummary.replaceChildren();

    // Main financial result
    const result = document.createElement("div");

    result.className = remaining < 0
        ? "summary-result deficit"
        : "summary-result surplus";

    result.textContent = remaining < 0
        ? `Over budget by ${formatCurrency(Math.abs(remaining))}`
        : `${formatCurrency(remaining)} Remaining Balance`;

    budgetSummary.appendChild(result);

    // Summary details
    const details = document.createElement("div");

    details.className = "summary-details";

    const summaryItems = [
        {
            title: "Total Income",
            amount: income
        },
        {
            title: "Total Expenses",
            amount: expenses
        },
        {
            title: "Remaining Balance",
            amount: remaining
        }
    ];

    summaryItems.forEach(item => {

        const card = document.createElement("div");

        card.className = "summary-item";

        const heading = document.createElement("h3");

        heading.textContent = formatCurrency(item.amount);

        const description = document.createElement("p");

        description.textContent = item.title;

        card.append(heading, description);

        details.appendChild(card);

    });

    budgetSummary.appendChild(details);

    output.classList.remove("hide");
}


// 12. MAIN BUDGET CALCULATION

function clearForm() {
    incomeInput.value = "";
    rentInput.value = "";
    budgetTitleInput.value = "";

    document.querySelectorAll(".input-container").forEach(container => {
        container.replaceChildren();
    });

    customExpenseGrid.replaceChildren();

    Array.from(entryDropdown.options).forEach(option => {
        if (!defaultCategories.includes(option.value)) {
            option.remove();
        }
    });

    customCategoryCounter = 0;

    currencySelect.value = "NGN";
    entryDropdown.value = "food";
    customCategoryInput.value = "";

    // Clear the calculator summary
    budgetSummary.replaceChildren();
    output.classList.add("hide");

    // Clear the printable report
    reportTitle.textContent = "";
    reportDate.textContent = "";
    reportContent.replaceChildren();
}

// 12. MAIN BUDGET CALCULATION
function calculateBudget() {
    try {
        // Validate budget title
        const title = budgetTitleInput.value.trim();

        if (!title) {
            throw new Error("Please give your budget a title.");
        }

        // Get income and expenses
        const income = getAmount(incomeInput, true);
        const rent = getAmount(rentInput);

        const food = getCategoryTotal("food");
        const utilities = getCategoryTotal("utilities");
        const entertainment = getCategoryTotal("entertainment");

        // Calculate custom category expenses
        let customExpenses = 0;

        customExpenseGrid
            .querySelectorAll(".expense-card")
            .forEach(categoryCard => {
                customExpenses += getCategoryTotal(categoryCard.id);
            });

        // Calculate totals
        const totalExpenses =
            rent + food + utilities + entertainment + customExpenses;

        const remainingBalance = income - totalExpenses;

        // Display calculator summary
        displaySummary(income, totalExpenses, remainingBalance);

        // Generate printable report
        buildPrintReport(income, totalExpenses, remainingBalance);

    } catch (error) {
        showError(error.message);
    }
}

// 12.5. GET SAVED BUDGETS
function getSavedBudgets() {
    try {
        const savedData = localStorage.getItem(SAVED_BUDGETS_KEY);

        if (!savedData) {
            return [];
        }

        const budgets = JSON.parse(savedData);

        return Array.isArray(budgets) ? budgets : [];
    } catch (error) {
        console.error("Unable to retrieve saved budgets:", error);
        return [];
    }
}

// COLLECT CURRENT BUDGET DATA
function collectBudgetData() {
    try {
        const title = budgetTitleInput.value.trim();

        if (!title) {
            alert("Please give your budget a title before saving.");
            budgetTitleInput.focus();
            return null;
        }

        const income = getAmount(incomeInput, true);
        const rent = getAmount(rentInput);

        // Collect all expense categories
        const categories = Array.from(
            document.querySelectorAll(".expense-card")
        ).map(card => {
            const entries = Array.from(
                card.querySelectorAll(".expense-entry")
            ).map(entry => {
                const nameInput = entry.querySelector(
                    'input[type="text"]:not(.amount-input)'
                );

                const amountInput = entry.querySelector(".amount-input");

                return {
                    name: nameInput ? nameInput.value.trim() : "",
                    amount: amountInput
                        ? amountInput.value.replace(/,/g, "")
                        : "0"
                };
            });

            return {
                id: card.id,
                name: card.querySelector("legend")?.textContent.trim()
                    || "Unnamed category",
                entries
            };
        });

        // Calculate expenses after collecting all categories
        const totalCategoryExpenses = categories.reduce((total, category) => {
            return total + category.entries.reduce((sum, entry) => {
                return sum + Number(entry.amount || 0);
            }, 0);
        }, 0);

        const totalExpenses = rent + totalCategoryExpenses;

        // Return complete budget information
        return {
            id: crypto.randomUUID(),
            title,
            currency: currencySelect.value,
            income,
            rent,
            totalExpenses,
            categories,
            createdAt: new Date().toISOString()
        };

    } catch (error) {
        alert(error.message || "Please check your budget entries.");
        return null;
    }
}


// SAVE BUDGET TO BROWSER STORAGE
function saveBudget() {
    const budget = collectBudgetData();

    if (!budget) {
        return;
    }

    const budgets = getSavedBudgets();

    budgets.push(budget);

    try {
        localStorage.setItem(
            SAVED_BUDGETS_KEY,
            JSON.stringify(budgets)
        );

        renderSavedBudgets();

        alert("Your budget has been saved successfully!");
    } catch (error) {
        console.error("Unable to save budget:", error);

        alert("Unable to save this budget. Your browser storage may be full.");
    }
}

// DELETE A SAVED BUDGET
function deleteBudget(budgetId) {
    const confirmDelete = confirm(
        "Are you sure you want to delete this saved budget?"
    );

    if (!confirmDelete) {
        return;
    }

    const budgets = getSavedBudgets();

    const updatedBudgets = budgets.filter(
        budget => budget.id !== budgetId
    );

    try {
        localStorage.setItem(
            SAVED_BUDGETS_KEY,
            JSON.stringify(updatedBudgets)
        );

        renderSavedBudgets();

        alert("Budget deleted successfully!");
    } catch (error) {
        console.error("Unable to delete budget:", error);
        alert("Unable to delete this budget. Please try again.");
    }
}

// LOAD A SAVED BUDGET
function loadBudget(budgetId) {

    const budgets = getSavedBudgets();

    const budget = budgets.find(item => item.id === budgetId);

    if (!budget) {
        alert("The selected budget could not be found.");
        return;
    }

    // Clear the current calculator
    clearForm();

    // Restore basic budget information
    budgetTitleInput.value = budget.title;
    incomeInput.value = Number(budget.income).toLocaleString("en-US");
    rentInput.value = Number(budget.rent).toLocaleString("en-US");
    currencySelect.value = budget.currency;

    // Restore expense categories and entries
    budget.categories.forEach(category => {

        let categoryId = category.id;

        // Recreate custom categories
        if (category.id.startsWith("custom-category-")) {

            customCategoryInput.value = category.name;

            addCustomCategory();

            categoryId = `custom-category-${customCategoryCounter}`;
        }

        // Restore individual expense entries
        category.entries.forEach(entry => {

            entryDropdown.value = categoryId;

            addEntry();

            const targetCard = document.getElementById(categoryId);

            const expenseEntries = targetCard.querySelectorAll(".expense-entry");

            const latestEntry = expenseEntries[expenseEntries.length - 1];

            const inputs = latestEntry.querySelectorAll("input");

            inputs[0].value = entry.name;
            inputs[1].value = Number(entry.amount).toLocaleString("en-US");

        });

    });

    // Recalculate and display the restored budget
    calculateBudget();

    alert("Your saved budget has been loaded successfully!");
}

// DISPLAY SAVED BUDGETS
function renderSavedBudgets() {
    const budgets = getSavedBudgets();

    savedBudgetsList.replaceChildren();

    if (budgets.length === 0) {
        const emptyMessage = document.createElement("p");
        emptyMessage.className = "empty-saved-budgets";
        emptyMessage.textContent = "You have no saved budgets yet.";

        savedBudgetsList.appendChild(emptyMessage);
        return;
    }

    budgets.forEach((budget) => {
        const card = document.createElement("div");
        card.className = "saved-budget-card";

        const title = document.createElement("h3");
        title.textContent = budget.title;

        const date = document.createElement("p");
        date.textContent = `Saved: ${new Date(budget.createdAt).toLocaleDateString()}`;

        const currency = budget.currency === "USD" ? "USD" : "NGN";

        const income = document.createElement("p");
        income.textContent = `Income: ${currency} ${Number(budget.income).toLocaleString()}`;

        const expenses = document.createElement("p");
        expenses.textContent = `Expenses: ${currency} ${Number(budget.totalExpenses).toLocaleString()}`;

        // ACTION BUTTONS
const actions = document.createElement("div");
actions.className = "saved-budget-actions";

const loadButton = document.createElement("button");
loadButton.type = "button";
loadButton.className = "load-budget-button";
loadButton.textContent = "Load Budget";

loadButton.addEventListener("click", () => {
    loadBudget(budget.id);
});

const deleteButton = document.createElement("button");
deleteButton.type = "button";
deleteButton.className = "delete-budget-button";
deleteButton.textContent = "Delete";

deleteButton.addEventListener("click", () => {
    deleteBudget(budget.id);
});

actions.append(loadButton, deleteButton);

card.append(title, date, income, expenses, actions);
        savedBudgetsList.appendChild(card);
    });
}

// 14. EVENT LISTENERS

// Add expense entry
addEntryButton.addEventListener("click", addEntry);


// Add custom category
addCategoryButton.addEventListener("click", addCustomCategory);


// Calculate budget
budgetForm.addEventListener("submit", event => {

    event.preventDefault();

    calculateBudget();

});

// PRINT BUDGET REPORT
printReportButton.addEventListener("click", () => {
    window.print();
});

// SAVE BUDGET BUTTON
saveBudgetButton.addEventListener("click", saveBudget);

// Clear calculator
clearButton.addEventListener("click", clearForm);


// Recalculate when currency changes
currencySelect.addEventListener("change", () => {

    if (!output.classList.contains("hide")) {

        calculateBudget();

    }

});


// Hide old results when the user changes an amount
budgetForm.addEventListener("input", event => {

    if (event.target !== currencySelect) {

        output.classList.add("hide");

    }

});

// LOAD SAVED BUDGETS WHEN THE PAGE OPENS
renderSavedBudgets()
;