# SpendWise - Expense Tracker

A simple, responsive web application to record, organise and monitor daily income and expenses. Built with plain HTML, CSS and JavaScript. All data is stored in the browser using LocalStorage, so no server or database is needed.

## Problem Statement

Many people do not maintain proper records of their daily spending. This application helps users track their income and expenses in one place.

## Features

- Add income and expense entries
- View total income, total expenses and available balance
- Categorise expenses: Food, Travel, Shopping, Education
- Edit and delete transactions
- Transaction history, latest first
- Filter transactions by category
- Expense breakdown by category
- Input validation with clear error messages
- Responsive layout for desktop, tablet and mobile
- Data persists after page refresh (LocalStorage)

## Tech Stack

| Layer | Technology |
|-------|------------|
| Structure | HTML5 |
| Styling | CSS3 (Flexbox, Grid, media queries) |
| Logic | Vanilla JavaScript (ES5 compatible) |
| Storage | Browser LocalStorage |

## Project Structure

```
expense-tracker/
|-- index.html    # Page structure
|-- style.css     # Styling and responsive layout
|-- script.js     # App logic and LocalStorage handling
|-- README.md     # Project overview
```

## How to Run

1. Download or clone the project.
2. Keep `index.html`, `style.css` and `script.js` in the same folder.
3. Double-click `index.html` to open it in any modern browser (Chrome, Edge, Firefox).

No installation or build step is required.

## How to Use

1. **Add a transaction:** Choose Expense or Income, enter title, amount, category and date, then click Add Transaction.
2. **View totals:** The top cards show Available Balance, Total Income and Total Expenses.
3. **Filter:** In Transaction History, use the dropdown to filter by category or Income.
4. **Edit:** Click Edit on a transaction, change the values in the form and click Update Transaction.
5. **Delete:** Click Delete and confirm to remove a transaction.
6. **Breakdown:** See category-wise spending in the Expense Breakdown section.

## Data Storage

Transactions are saved in LocalStorage under the key `expense_tracker_transactions` as a JSON array. Each transaction has this shape:

```json
{
  "id": "unique-id",
  "createdAt": 1766140000000,
  "type": "expense",
  "title": "Lunch",
  "amount": 250,
  "category": "Food",
  "date": "2026-12-19"
}
```

To reset the app, clear this key from the browser's Developer Tools (Application > Local Storage).

## Validation Rules

- Title is required
- Amount must be greater than 0
- Date is required

## Security Notes

User-entered text is escaped before being displayed, which prevents HTML injection through transaction titles.

## Limitations

- Data is stored per browser and per device. Clearing browser data removes it.
- Currency is fixed to Indian Rupee (₹).

## Future Improvements

- Charts (pie / bar) using Chart.js
- Export and import data as CSV
- Monthly and date-range filters
- Budget limits with alerts
- Dark mode
