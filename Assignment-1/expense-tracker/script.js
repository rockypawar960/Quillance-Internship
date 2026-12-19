(function () {
  "use strict";

  var STORAGE_KEY = "expense_tracker_transactions";
  var EXPENSE_CATEGORIES = ["Food", "Travel", "Shopping", "Education"];

  // Elements
  var form = document.getElementById("txForm");
  var editIdInput = document.getElementById("editId");
  var titleInput = document.getElementById("title");
  var amountInput = document.getElementById("amount");
  var categorySelect = document.getElementById("category");
  var dateInput = document.getElementById("date");
  var formTitle = document.getElementById("formTitle");
  var submitBtn = document.getElementById("submitBtn");
  var cancelBtn = document.getElementById("cancelBtn");
  var formError = document.getElementById("formError");
  var typeRadios = document.querySelectorAll('input[name="type"]');
  var filterSelect = document.getElementById("filter");
  var txList = document.getElementById("txList");
  var emptyMsg = document.getElementById("emptyMsg");
  var balanceEl = document.getElementById("balance");
  var incomeEl = document.getElementById("totalIncome");
  var expenseEl = document.getElementById("totalExpense");
  var breakdownEl = document.getElementById("breakdownBars");

  var transactions = load();

  // ---------- Storage ----------
  function load() {
    try {
      var data = JSON.parse(localStorage.getItem(STORAGE_KEY));
      return Array.isArray(data) ? data : [];
    } catch (e) {
      return [];
    }
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
    } catch (e) {
      formError.textContent = "Could not save data (storage unavailable).";
    }
  }

  // ---------- Helpers ----------
  function formatMoney(n) {
    return "₹" + Number(n).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function todayISO() {
    var d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 10);
  }

  function formatDate(iso) {
    var p = iso.split("-");
    if (p.length !== 3) return iso;
    var d = new Date(p[0], p[1] - 1, p[2]);
    return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  }

  function selectedType() {
    for (var i = 0; i < typeRadios.length; i++) {
      if (typeRadios[i].checked) return typeRadios[i].value;
    }
    return "expense";
  }

  function setType(type) {
    for (var i = 0; i < typeRadios.length; i++) {
      typeRadios[i].checked = typeRadios[i].value === type;
    }
    updateCategoryState();
  }

  function updateCategoryState() {
    var isIncome = selectedType() === "income";
    categorySelect.disabled = isIncome;
    categorySelect.title = isIncome ? "Income does not need a category" : "";
  }

  function newId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  // ---------- Render ----------
  function render() {
    renderSummary();
    renderList();
    renderBreakdown();
  }

  function renderSummary() {
    var income = 0, expense = 0;
    transactions.forEach(function (t) {
      if (t.type === "income") income += t.amount;
      else expense += t.amount;
    });
    var balance = income - expense;
    incomeEl.textContent = formatMoney(income);
    expenseEl.textContent = formatMoney(expense);
    balanceEl.textContent = formatMoney(balance);
    balanceEl.classList.toggle("negative", balance < 0);
  }

  function renderList() {
    var filter = filterSelect.value;
    var items = transactions.filter(function (t) {
      if (filter === "All") return true;
      if (filter === "Income") return t.type === "income";
      return t.type === "expense" && t.category === filter;
    });

    items.sort(function (a, b) {
      if (a.date === b.date) return b.createdAt - a.createdAt;
      return a.date < b.date ? 1 : -1;
    });

    txList.innerHTML = "";
    emptyMsg.hidden = items.length > 0;

    items.forEach(function (t) {
      var cat = t.type === "income" ? "Income" : t.category;
      var sign = t.type === "income" ? "+" : "-";
      var li = document.createElement("li");
      li.className = "tx-item";
      li.innerHTML =
        '<div class="tx-info">' +
          '<div class="tx-title">' + escapeHTML(t.title) + "</div>" +
          '<div class="tx-meta">' + escapeHTML(cat) + " • " + escapeHTML(formatDate(t.date)) + "</div>" +
        "</div>" +
        '<div class="tx-amount ' + t.type + '">' + sign + formatMoney(t.amount) + "</div>" +
        '<div class="tx-actions">' +
          '<button class="icon-btn" data-action="edit" data-id="' + escapeHTML(t.id) + '" aria-label="Edit">Edit</button>' +
          '<button class="icon-btn" data-action="delete" data-id="' + escapeHTML(t.id) + '" aria-label="Delete">Delete</button>' +
        "</div>";
      txList.appendChild(li);
    });
  }

  function renderBreakdown() {
    var totals = {};
    EXPENSE_CATEGORIES.forEach(function (c) { totals[c] = 0; });
    var totalExpense = 0;
    transactions.forEach(function (t) {
      if (t.type === "expense") {
        totals[t.category] = (totals[t.category] || 0) + t.amount;
        totalExpense += t.amount;
      }
    });

    breakdownEl.innerHTML = "";
    EXPENSE_CATEGORIES.forEach(function (c) {
      var pct = totalExpense > 0 ? (totals[c] / totalExpense) * 100 : 0;
      var row = document.createElement("div");
      row.className = "bar-row";
      row.innerHTML =
        '<div class="bar-label"><span>' + c + "</span><span>" +
        formatMoney(totals[c]) + " (" + pct.toFixed(0) + "%)</span></div>" +
        '<div class="bar-track"><div class="bar-fill" style="width:' + pct + '%"></div></div>';
      breakdownEl.appendChild(row);
    });
  }

  // ---------- Form handling ----------
  function resetForm() {
    form.reset();
    editIdInput.value = "";
    dateInput.value = todayISO();
    setType("expense");
    formTitle.textContent = "Add Transaction";
    submitBtn.textContent = "Add Transaction";
    cancelBtn.hidden = true;
    formError.textContent = "";
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    formError.textContent = "";

    var title = titleInput.value.trim();
    var amount = parseFloat(amountInput.value);
    var date = dateInput.value;
    var type = selectedType();
    var category = type === "income" ? "Income" : categorySelect.value;

    if (!title) { formError.textContent = "Please enter a title."; return; }
    if (!isFinite(amount) || amount <= 0) { formError.textContent = "Enter an amount greater than 0."; return; }
    if (!date) { formError.textContent = "Please select a date."; return; }

    var editId = editIdInput.value;
    if (editId) {
      transactions = transactions.map(function (t) {
        if (t.id !== editId) return t;
        return { id: t.id, createdAt: t.createdAt, type: type, title: title, amount: amount, category: category, date: date };
      });
    } else {
      transactions.push({
        id: newId(),
        createdAt: Date.now(),
        type: type,
        title: title,
        amount: amount,
        category: category,
        date: date
      });
    }

    save();
    render();
    resetForm();
  });

  typeRadios.forEach(function (r) {
    r.addEventListener("change", updateCategoryState);
  });

  cancelBtn.addEventListener("click", resetForm);
  filterSelect.addEventListener("change", renderList);

  // Edit / delete via event delegation
  txList.addEventListener("click", function (e) {
    var btn = e.target.closest("button[data-action]");
    if (!btn) return;
    var id = btn.getAttribute("data-id");
    var action = btn.getAttribute("data-action");

    if (action === "delete") {
      if (confirm("Delete this transaction?")) {
        transactions = transactions.filter(function (t) { return t.id !== id; });
        save();
        if (editIdInput.value === id) resetForm();
        render();
      }
    } else if (action === "edit") {
      var t = transactions.filter(function (x) { return x.id === id; })[0];
      if (!t) return;
      editIdInput.value = t.id;
      setType(t.type);
      titleInput.value = t.title;
      amountInput.value = t.amount;
      if (t.type === "expense") categorySelect.value = t.category;
      dateInput.value = t.date;
      formTitle.textContent = "Edit Transaction";
      submitBtn.textContent = "Update Transaction";
      cancelBtn.hidden = false;
      form.scrollIntoView({ behavior: "smooth", block: "center" });
      titleInput.focus();
    }
  });

  // ---------- Init ----------
  resetForm();
  render();
})();
