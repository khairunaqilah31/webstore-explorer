# **Web Store Explorer**

**A strawberry matcha–themed product dashboard built with pure HTML, CSS and JavaScript.**

Developed as part of the **Future Technologies Upskilling Programme**.

**Live demo:** [khairunaqilah31.github.io/webstore-explorer](https://khairunaqilah31.github.io/webstore-explorer/)

---

## **Table of Contents**

1. [Overview](#overview)
2. [Features](#features)
3. [Tech Stack](#tech-stack)
4. [Project Structure](#project-structure)
5. [How It Works](#how-it-works)
6. [Getting Started](#getting-started)
7. [Testing Checklist](#testing-checklist)
8. [Credits](#credits)

---

## **Overview**

Web Store Explorer is a responsive web dashboard that queries a public REST API, displays the products as cards, and lets users bookmark items into a **Favorites** list. Saved favorites are stored in the browser with `localStorage`, so they remain after the page is refreshed or the browser is closed.

The project follows the **Data-First architecture**: all data is kept in one central `state` object, and a single `render()` function draws the page from that state. No framework is used.

---

## **Features**

| Feature | Description |
|---|---|
| **Live API data** | Products are fetched from the Fake Store API with `async`/`await`. |
| **Loading and error states** | A loading message appears while data is fetched; a readable error and a **Retry** button appear if the request fails. |
| **Search filter** | Products are filtered by title as the user types. |
| **Favorites** | Products can be saved and removed; the **Save** button changes to **Saved ✓** once added. |
| **Live counter** | The favorites badge updates instantly with every change. |
| **Persistence** | Favorites are saved to `localStorage` and restored on page load. |
| **Responsive layout** | The layout adapts to desktop, tablet and mobile screens. |
| **Strawberry matcha theme** | Matcha green, strawberry pink and milk cream colour palette. |

---

## **Tech Stack**

- **HTML5**: semantic page structure
- **CSS3**: custom properties, Flexbox, CSS Grid and media queries
- **JavaScript (ES6+)**: Fetch API, `async`/`await`, template literals, event delegation
- **Web Storage API**: `localStorage` for persistence
- **Fake Store API**: public REST API for product data
- **GitHub Pages**: hosting

---

## **Project Structure**

```
webstore-explorer/
├── index.html   # Page layout and element anchors
├── style.css    # Strawberry matcha theme and responsive styles
├── app.js       # State, fetching, rendering, favorites and storage logic
└── README.md    # Project documentation
```

---

## **How It Works**

### **Milestone 1: Connect to the API**
`fetchItems()` follows the three-step fetch pattern:
1. Send the request with `fetch()`.
2. Validate the response with `response.ok`.
3. Unpack the body with `response.json()`.

Errors are caught with `try...catch`, and `finally` ensures the loading state is always cleared.

### **Milestone 2: Data-First State and Render**
```js
const state = {
  allItems: [],
  items: [],
  favorites: [],
  query: '',
  loading: false,
  error: null
};
```
Event handlers only change `state`, then call `render()`, which rebuilds the product grid, favorites list, status message and counter from the current state.

### **Milestone 3: Add and Remove Favorites**
A single click listener on each parent container (event delegation) reads `data-action` and `data-id` from the clicked button and calls `addFavorite()` or `removeFavorite()`. The counter is always set from `state.favorites.length`.

### **Milestone 4: Browser Persistence**
- **Save:** `localStorage.setItem(key, JSON.stringify(state.favorites))` runs after every change.
- **Load:** on startup, `JSON.parse()` restores the saved list inside a `try...catch`, falling back to an empty array if storage is empty or corrupted.

---

## **Getting Started**

### **Option 1: View online**
Open the [live demo](https://khairunaqilah31.github.io/webstore-explorer/).

### **Option 2: Run locally**
1. Download or clone the repository:
   ```bash
   git clone https://github.com/khairunaqilah31/webstore-explorer.git
   ```
2. Open the folder and double-click `index.html`.
3. An internet connection is required to load the products.

---

## **Testing Checklist**

| Test | Expected result |
|---|---|
| **Console check** | Press F12 → Console; no red errors after refresh. |
| **Loading / error UI** | "Loading products..." appears during fetch; an error and Retry button appear if the API fails. |
| **Search** | Typing a product name filters the cards in real time. |
| **Favorites and counter** | Clicking **Save** adds the item to the sidebar, increases the counter and disables the button. |
| **Refresh test** | After saving items and pressing F5, the favorites and counter are restored. |

---

## **Credits**

- Product data: [Fake Store API](https://fakestoreapi.com/)
- Fonts: [Fraunces](https://fonts.google.com/specimen/Fraunces) and [Nunito](https://fonts.google.com/specimen/Nunito) from Google Fonts
- Built by **[khairunaqilah31](https://github.com/khairunaqilah31)** for the **Future Technologies Upskilling Programme**
