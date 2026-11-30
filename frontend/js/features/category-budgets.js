import { categories, categoryLabel } from "../core/categories.js";
import { currentMonthValue, formatMoney, transactionMonthValue } from "../core/formatting.js";
import { state } from "../core/state.js";
import { dom } from "../core/dom.js";
import { fetchCategoryBudgets, removeCategoryBudget, saveCategoryBudget } from "../services/api.js";

const EXPENSE_CATEGORIES = [
    "groceries", "bills", "housing", "transport", "dining",
    "health", "education", "clothing", "entertainment", "other"
];
let loadSequence = 0;

const isTurkish = () => state.currentLang === "tr";

function showMessage(message, isError = false) {
    dom.categoryBudgetMessage.textContent = message;
    dom.categoryBudgetMessage.classList.toggle("is-error", isError);
}

function renderCategoryOptions() {
    const selectedCategory = dom.categoryBudgetCategory.value;
    dom.categoryBudgetCategory.replaceChildren();
    EXPENSE_CATEGORIES.forEach((categoryId) => {
        const option = document.createElement("option");
        option.value = categoryId;
        option.textContent = categoryLabel(categoryId);
        dom.categoryBudgetCategory.appendChild(option);
    });
    if (EXPENSE_CATEGORIES.includes(selectedCategory)) {
        dom.categoryBudgetCategory.value = selectedCategory;
    }
}

function spendingFor(categoryId, month) {
    return state.currentTransactions
        .filter((transaction) =>
            transaction.type === "gider" &&
            transaction.category === categoryId &&
            transaction.createdAt &&
            transactionMonthValue(transaction.createdAt) === month
        )
        .reduce((total, transaction) => total + Number(transaction.amount), 0);
}

function renderBudgets() {
    dom.categoryBudgetList.replaceChildren();
    const month = dom.analysisMonth.value || currentMonthValue();
    const budgets = state.currentCategoryBudgets
        .filter((budget) => budget.month === month)
        .sort((first, second) =>
            categoryLabel(first.category).localeCompare(categoryLabel(second.category), isTurkish() ? "tr" : "en")
        );

    if (!state.categoryBudgetsLoaded) {
        dom.categoryBudgetList.textContent = isTurkish()
            ? "Bütçe bilgileri yükleniyor…"
            : "Loading budget limits…";
        return;
    }
    if (!state.transactionsLoaded) {
        dom.categoryBudgetList.textContent = isTurkish()
            ? "Harcamaları görmek için işlem verilerinin yüklenmesini bekle."
            : "Wait for transactions to load to see spending progress.";
        return;
    }
    if (budgets.length === 0) {
        dom.categoryBudgetList.textContent = isTurkish()
            ? "Bu ay için kategori limiti eklemedin."
            : "No category limits set for this month.";
        return;
    }

    budgets.forEach((budget) => {
        const amount = Number(budget.amount);
        const spent = spendingFor(budget.category, month);
        const ratio = amount > 0 ? spent / amount : 0;
        const progress = Math.min(100, Math.max(0, ratio * 100));
        const overBudget = spent > amount;
        const nearLimit = !overBudget && ratio >= 0.8;
        const card = document.createElement("article");
        card.className = "category-budget-card";
        card.classList.toggle("is-over", overBudget);
        card.classList.toggle("is-near", nearLimit);

        const heading = document.createElement("div");
        heading.className = "category-budget-heading";
        const name = document.createElement("strong");
        name.textContent = (categories[budget.category]?.icon || categories.other.icon) +
            " " + categoryLabel(budget.category);
        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "×";
        deleteButton.setAttribute(
            "aria-label",
            isTurkish()
                ? categoryLabel(budget.category) + " bütçe limitini sil"
                : "Delete " + categoryLabel(budget.category) + " budget limit"
        );
        deleteButton.addEventListener("click", () => deleteBudget(budget));
        heading.append(name, deleteButton);

        const figures = document.createElement("p");
        figures.className = "category-budget-figures";
        figures.textContent = formatMoney(spent) + " / " + formatMoney(amount);

        const meter = document.createElement("div");
        meter.className = "category-budget-meter";
        meter.setAttribute("role", "progressbar");
        meter.setAttribute("aria-valuemin", "0");
        meter.setAttribute("aria-valuemax", "100");
        meter.setAttribute("aria-valuenow", Math.round(progress).toString());
        meter.setAttribute(
            "aria-label",
            isTurkish()
                ? categoryLabel(budget.category) + " bütçe kullanımı"
                : categoryLabel(budget.category) + " budget usage"
        );
        const fill = document.createElement("span");
        fill.style.width = progress + "%";
        meter.appendChild(fill);

        const status = document.createElement("p");
        status.className = "category-budget-status";
        if (overBudget) {
            status.textContent = isTurkish()
                ? "Limit " + formatMoney(spent - amount) + " aşıldı"
                : "Over limit by " + formatMoney(spent - amount);
        } else if (nearLimit) {
            status.textContent = isTurkish()
                ? "Limite yaklaşıyorsun · kalan " + formatMoney(amount - spent)
                : "Approaching limit · " + formatMoney(amount - spent) + " remaining";
        } else {
            status.textContent = isTurkish()
                ? "Kalan " + formatMoney(amount - spent)
                : formatMoney(amount - spent) + " remaining";
        }

        card.append(heading, figures, meter, status);
        dom.categoryBudgetList.appendChild(card);
    });
}

function updateLanguage() {
    dom.categoryBudgetTitle.textContent = isTurkish()
        ? "🎯 Aylık kategori bütçeleri"
        : "🎯 Monthly category budgets";
    dom.categoryBudgetNote.textContent = isTurkish()
        ? "Seçili ay için gider limiti belirle. Tutarları TL gir; para birimi seçimi yalnızca görüntüyü değiştirir."
        : "Set expense limits for the selected month. Enter amounts in TRY; display currency only changes how amounts look.";
    dom.categoryBudgetAmount.placeholder = isTurkish() ? "Aylık limit (TL)" : "Monthly limit (TRY)";
    dom.categoryBudgetAmount.setAttribute(
        "aria-label",
        isTurkish() ? "Aylık kategori bütçe limiti, Türk lirası" : "Monthly category budget limit in Turkish lira"
    );
    dom.categoryBudgetCategory.setAttribute(
        "aria-label",
        isTurkish() ? "Bütçe kategorisi" : "Budget category"
    );
    dom.categoryBudgetSaveButton.textContent = isTurkish() ? "Limiti kaydet" : "Save limit";
    renderCategoryOptions();
    renderBudgets();
}

async function loadBudgets() {
    const user = state.currentUser;
    const requestId = ++loadSequence;
    if (!user) {
        state.currentCategoryBudgets = [];
        state.categoryBudgetsLoaded = false;
        renderBudgets();
        return;
    }

    state.categoryBudgetsLoaded = false;
    renderBudgets();
    try {
        const budgets = user.isGuest
            ? state.guestCategoryBudgets
            : await fetchCategoryBudgets();
        if (requestId !== loadSequence || state.currentUser?.userId !== user.userId) return;
        state.currentCategoryBudgets = budgets;
        state.categoryBudgetsLoaded = true;
        renderBudgets();
    } catch (error) {
        if (requestId !== loadSequence) return;
        state.categoryBudgetsLoaded = false;
        console.error("Could not load category budgets:", error);
        dom.categoryBudgetList.textContent = (isTurkish()
            ? "Bütçe limitleri yüklenemedi: "
            : "Could not load budget limits: ") + error.message;
    }
}

async function saveBudget() {
    const user = state.currentUser;
    const month = dom.analysisMonth.value;
    const category = dom.categoryBudgetCategory.value;
    const amount = Number(dom.categoryBudgetAmount.value);
    if (!user || !/^\d{4}-(0[1-9]|1[0-2])$/.test(month) ||
        !EXPENSE_CATEGORIES.includes(category) ||
        !Number.isFinite(amount) || amount <= 0 || amount > 1_000_000_000_000) {
        showMessage(isTurkish()
            ? "Geçerli bir ay ve sıfırdan büyük bütçe limiti gir."
            : "Choose a valid month and enter a budget limit greater than zero.", true);
        return;
    }

    dom.categoryBudgetSaveButton.disabled = true;
    try {
        let savedBudget;
        if (user.isGuest) {
            savedBudget = { userId: 0, month, category, amount };
            const existingIndex = state.guestCategoryBudgets.findIndex((budget) =>
                budget.month === month && budget.category === category
            );
            if (existingIndex >= 0) state.guestCategoryBudgets[existingIndex] = savedBudget;
            else state.guestCategoryBudgets.push(savedBudget);
        } else {
            savedBudget = await saveCategoryBudget(month, category, amount);
        }
        const existingIndex = state.currentCategoryBudgets.findIndex((budget) =>
            budget.month === month && budget.category === category
        );
        if (existingIndex >= 0) state.currentCategoryBudgets[existingIndex] = savedBudget;
        else state.currentCategoryBudgets.push(savedBudget);
        state.categoryBudgetsLoaded = true;
        dom.categoryBudgetAmount.value = "";
        showMessage(isTurkish() ? "Aylık limit kaydedildi." : "Monthly limit saved.");
        renderBudgets();
    } catch (error) {
        console.error("Could not save category budget:", error);
        showMessage((isTurkish() ? "Limit kaydedilemedi: " : "Could not save limit: ") + error.message, true);
    } finally {
        dom.categoryBudgetSaveButton.disabled = false;
    }
}

async function deleteBudget(budget) {
    const user = state.currentUser;
    if (!user) return;
    const confirmed = window.confirm(isTurkish()
        ? categoryLabel(budget.category) + " için bu aylık limit silinsin mi?"
        : "Delete the monthly limit for " + categoryLabel(budget.category) + "?");
    if (!confirmed) return;

    try {
        if (user.isGuest) {
            state.guestCategoryBudgets = state.guestCategoryBudgets.filter((item) =>
                item.month !== budget.month || item.category !== budget.category
            );
        } else {
            await removeCategoryBudget(budget.month, budget.category);
        }
        state.currentCategoryBudgets = state.currentCategoryBudgets.filter((item) =>
            item.month !== budget.month || item.category !== budget.category
        );
        showMessage(isTurkish() ? "Aylık limit silindi." : "Monthly limit deleted.");
        renderBudgets();
    } catch (error) {
        console.error("Could not delete category budget:", error);
        showMessage((isTurkish() ? "Limit silinemedi: " : "Could not delete limit: ") + error.message, true);
    }
}

export function initializeCategoryBudgets() {
    updateLanguage();
    dom.categoryBudgetForm.addEventListener("submit", (event) => {
        event.preventDefault();
        saveBudget();
    });
    dom.analysisMonth.addEventListener("change", renderBudgets);
    window.addEventListener("budget:userchange", loadBudgets);
    window.addEventListener("budget:transactionschange", renderBudgets);
    window.addEventListener("budget:currencychange", renderBudgets);
    window.addEventListener("budget:languagechange", updateLanguage);
}
