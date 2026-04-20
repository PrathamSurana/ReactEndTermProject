// src/utils/splitAlgorithm.js
// ---------------------------------------------------------------
// The debt simplification algorithm.
// Given a list of expenses, it computes the MINIMUM number of
// transactions needed to settle all debts in a group.
//
// Algorithm:
// 1. Compute each member's net balance (positive = owed money,
//    negative = owes money)
// 2. Separate into creditors (+) and debtors (-)
// 3. Greedily pair the largest creditor with the largest debtor
// 4. Repeat until all balances are zero
// ---------------------------------------------------------------

/**
 * Compute per-member net balances from a list of expenses.
 *
 * @param {Array} expenses  - Array of expense objects from Firestore
 * @param {Array} members   - Array of { uid, name } member objects
 * @returns {Object}        - { uid: netBalance } map
 */
export function computeBalances(expenses, members) {
  const balances = {}
  members.forEach(m => { balances[m.uid] = 0 })

  expenses.forEach(expense => {
    const { paidBy, amount, splits } = expense
    // The payer is owed the full amount
    balances[paidBy] = (balances[paidBy] || 0) + amount

    // Each person in the split owes their share
    splits.forEach(split => {
      balances[split.uid] = (balances[split.uid] || 0) - split.amount
    })
  })

  return balances
}

/**
 * Simplify debts to the minimum number of transactions.
 *
 * @param {Object} balances   - { uid: netBalance } map
 * @param {Array}  members    - Array of { uid, name } to look up display names
 * @returns {Array}           - Array of { from, fromName, to, toName, amount }
 */
export function simplifyDebts(balances, members) {
  const nameMap = {}
  members.forEach(m => { nameMap[m.uid] = m.name })

  // Build lists of creditors (positive balance) and debtors (negative)
  const creditors = []
  const debtors   = []

  Object.entries(balances).forEach(([uid, balance]) => {
    const rounded = Math.round(balance * 100) / 100
    if (rounded > 0.01)  creditors.push({ uid, amount:  rounded })
    if (rounded < -0.01) debtors.push(  { uid, amount: -rounded })
  })

  // Sort descending so we always process the biggest imbalance first
  creditors.sort((a, b) => b.amount - a.amount)
  debtors.sort(  (a, b) => b.amount - a.amount)

  const transactions = []

  while (creditors.length && debtors.length) {
    const creditor = creditors[0]
    const debtor   = debtors[0]

    const settled = Math.min(creditor.amount, debtor.amount)

    transactions.push({
      from:      debtor.uid,
      fromName:  nameMap[debtor.uid]   || debtor.uid,
      to:        creditor.uid,
      toName:    nameMap[creditor.uid] || creditor.uid,
      amount:    Math.round(settled * 100) / 100,
    })

    creditor.amount -= settled
    debtor.amount   -= settled

    if (creditor.amount < 0.01) creditors.shift()
    if (debtor.amount   < 0.01) debtors.shift()
  }

  return transactions
}

/**
 * Split an expense amount equally among selected members.
 */
export function splitEqually(amount, memberUids) {
  if (!memberUids.length) return []
  const share = Math.floor((amount / memberUids.length) * 100) / 100
  const remainder = Math.round((amount - share * memberUids.length) * 100) / 100

  return memberUids.map((uid, i) => ({
    uid,
    amount: i === 0 ? Math.round((share + remainder) * 100) / 100 : share,
  }))
}

/**
 * Split an expense by custom percentages.
 * percentages must sum to 100.
 */
export function splitByPercentage(amount, memberPercentages) {
  return memberPercentages.map(({ uid, percentage }) => ({
    uid,
    amount: Math.round((amount * percentage) / 100 * 100) / 100,
  }))
}

/**
 * Format a currency amount for display.
 */
export function formatAmount(amount, currency = '₹') {
  return `${currency}${Math.abs(amount).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}
