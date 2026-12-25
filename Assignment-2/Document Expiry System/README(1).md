# Document Expiry Tracker

A web dashboard to organise important documents and get alerts before they expire.

## Features

- Add documents with name, category, issue date and expiry date
- View all saved documents, sorted by nearest expiry
- Alerts for documents expiring within 30 days
- Expired documents highlighted in red, expiring ones in yellow
- Search by name
- Edit and delete records
- Optional browser notifications while the app is open

## Tech Stack

HTML, CSS, JavaScript, LocalStorage

## How to Run

1. Put `index.html`, `style.css` and `script.js` in the same folder.
2. Open `index.html` in a modern browser.

No installation or server is needed.

## Project Structure

```
├── index.html   # Page structure
├── style.css    # Styling
├── script.js    # App logic and storage
└── README.md
```

## Configuration

To change the alert window, edit `ALERT_DAYS` in `script.js` and the "30 days" label in `index.html`.

## Limitations

- Data is stored only in the current browser; clearing browser data deletes it.
- Notifications do not arrive when the app is closed.
