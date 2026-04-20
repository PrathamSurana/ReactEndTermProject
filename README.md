# SplitRight 💸

> Split bills, not friendships.

A production-grade React + Firebase group expense splitter with intelligent debt simplification.

---

## Features

- **Auth** — Email/password + Google sign-in
- **Groups** — Create groups, add members by email, set currency
- **Expenses** — Add, edit, delete with equal or percentage splits
- **Debt simplification** — Minimum-transaction algorithm settles everyone in fewest payments
- **Real-time** — All data syncs live via Firestore `onSnapshot`
- **Balance chart** — Visual bar chart of who owes what
- **Settle up** — Record payments and track settlement history
- **Responsive** — Works on mobile and desktop

---

## Tech stack

| Layer       | Tech                              |
|-------------|-----------------------------------|
| Frontend    | React 18, Vite, React Router 6    |
| Styling     | Tailwind CSS                      |
| Charts      | Recharts                          |
| Backend     | Firebase (Auth + Firestore)       |
| Deployment  | Vercel / Netlify                  |

---

## Setup

### 1. Clone and install

```bash
git clone https://github.com/your-username/splitright.git
cd splitright
npm install
```

### 2. Create a Firebase project

1. Go to [console.firebase.google.com](https://console.firebase.google.com)
2. Create a new project
3. Add a **Web App** to the project
4. Enable **Authentication** → Email/Password + Google
5. Create a **Firestore** database (start in test mode, then apply security rules)
6. Copy your config values

### 3. Configure environment variables

```bash
cp .env.example .env
```

Edit `.env` and paste your Firebase config values.

### 4. Apply Firestore security rules

Copy the contents of `firestore.rules` into **Firebase Console → Firestore → Rules** and publish.

### 5. Run locally

```bash
npm run dev
```

App runs at `http://localhost:5173`

---

## Project structure

```
src/
├── pages/          # Route-level components
│   ├── Login.jsx
│   ├── Signup.jsx
│   ├── Dashboard.jsx
│   ├── GroupDetail.jsx
│   ├── SettleUp.jsx
│   └── Profile.jsx
├── components/     # Reusable UI components
│   ├── GroupCard.jsx
│   ├── ExpenseItem.jsx
│   ├── SplitForm.jsx
│   ├── BalanceChart.jsx
│   ├── MemberList.jsx
│   ├── Navbar.jsx
│   ├── ProtectedRoute.jsx
│   └── LoadingSpinner.jsx
├── hooks/          # Custom React hooks
│   ├── useGroups.js
│   ├── useExpenses.js
│   └── useBalances.js
├── context/        # Global state via Context API
│   ├── AuthContext.jsx
│   └── NotificationContext.jsx
├── services/       # Firebase operations
│   ├── authService.js
│   ├── groupService.js
│   ├── expenseService.js
│   └── balanceService.js
└── utils/
    └── splitAlgorithm.js   # Core debt simplification logic
```

---

## The debt simplification algorithm

The key algorithm in `src/utils/splitAlgorithm.js`:

1. Compute each member's **net balance** (total paid − total owed)
2. Separate into **creditors** (positive) and **debtors** (negative)
3. Sort both lists descending by amount
4. Greedily pair the **largest creditor** with the **largest debtor**
5. Subtract the minimum of the two — record a transaction
6. Repeat until all balances reach zero

This guarantees the minimum number of payments needed.

---

## Deployment

```bash
npm run build
```

Deploy the `dist/` folder to [Vercel](https://vercel.com) or [Netlify](https://netlify.com).

Add your environment variables in the deployment dashboard.

---

## React concepts used

| Concept             | Where                                      |
|---------------------|--------------------------------------------|
| `useState`          | Every form, modal, toggle                  |
| `useEffect`         | Firestore subscriptions, group loading     |
| `useContext`        | Auth, notifications throughout app         |
| `useMemo`           | `useBalances` — prevents recalculation     |
| `useCallback`       | Toast add in NotificationContext           |
| `useRef`            | (available to extend — e.g. focus traps)   |
| `lazy` + `Suspense` | SplitForm, BalanceChart (code splitting)   |
| Controlled inputs   | All forms                                  |
| Lifting state up    | Group data flows from GroupDetail down     |
| Context API         | AuthContext, NotificationContext           |
| React Router        | All navigation + protected routes          |

---

## License

MIT
