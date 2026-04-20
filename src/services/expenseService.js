// src/services/expenseService.js
import {
  collection, doc, addDoc, getDoc, updateDoc,
  deleteDoc, query, orderBy, onSnapshot,
  serverTimestamp, increment,
} from 'firebase/firestore'
import { db } from '../firebase'

const GROUPS = 'groups'

function expensesRef(groupId) {
  return collection(db, GROUPS, groupId, 'expenses')
}

/** Add a new expense to a group */
export async function addExpense(groupId, { description, amount, paidBy, paidByName, splits, category, date }) {
  const ref = await addDoc(expensesRef(groupId), {
    description,
    amount:      Number(amount),
    paidBy,
    paidByName,
    splits,       // [{ uid, name, amount }]
    category:    category || 'General',
    date:        date || new Date().toISOString().split('T')[0],
    settled:     false,
    createdAt:   serverTimestamp(),
    updatedAt:   serverTimestamp(),
  })

  // Increment group total
  await updateDoc(doc(db, GROUPS, groupId), {
    totalExpenses: increment(Number(amount)),
    updatedAt:     serverTimestamp(),
  })

  return ref.id
}

/** Update an existing expense */
export async function updateExpense(groupId, expenseId, updates) {
  const oldSnap = await getDoc(doc(db, GROUPS, groupId, 'expenses', expenseId))
  const oldAmount = oldSnap.data()?.amount || 0
  const newAmount = Number(updates.amount ?? oldAmount)

  await updateDoc(doc(db, GROUPS, groupId, 'expenses', expenseId), {
    ...updates,
    amount:    newAmount,
    updatedAt: serverTimestamp(),
  })

  // Adjust group total
  const diff = newAmount - oldAmount
  if (diff !== 0) {
    await updateDoc(doc(db, GROUPS, groupId), {
      totalExpenses: increment(diff),
      updatedAt:     serverTimestamp(),
    })
  }
}

/** Delete an expense */
export async function deleteExpense(groupId, expenseId) {
  const snap = await getDoc(doc(db, GROUPS, groupId, 'expenses', expenseId))
  const amount = snap.data()?.amount || 0

  await deleteDoc(doc(db, GROUPS, groupId, 'expenses', expenseId))
  await updateDoc(doc(db, GROUPS, groupId), {
    totalExpenses: increment(-amount),
    updatedAt:     serverTimestamp(),
  })
}

/** Mark an expense as settled */
export async function markExpenseSettled(groupId, expenseId) {
  await updateDoc(doc(db, GROUPS, groupId, 'expenses', expenseId), {
    settled:   true,
    updatedAt: serverTimestamp(),
  })
}

/** Real-time listener for all expenses in a group */
export function subscribeToExpenses(groupId, callback) {
  const q = query(expensesRef(groupId), orderBy('createdAt', 'desc'))
  return onSnapshot(q, snap => {
    const expenses = snap.docs.map(d => ({ id: d.id, ...d.data() }))
    callback(expenses)
  })
}

export const EXPENSE_CATEGORIES = [
  'Food & Drinks',
  'Transport',
  'Accommodation',
  'Entertainment',
  'Groceries',
  'Utilities',
  'Shopping',
  'General',
]
