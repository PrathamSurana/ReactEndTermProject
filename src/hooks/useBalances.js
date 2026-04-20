// src/hooks/useBalances.js
import { useMemo } from 'react'
import { computeBalances, simplifyDebts } from '../utils/splitAlgorithm'

export function useBalances(expenses, members) {
  const balances = useMemo(
    () => computeBalances(expenses, members),
    [expenses, members]
  )

  const transactions = useMemo(
    () => simplifyDebts(balances, members),
    [balances, members]
  )

  return { balances, transactions }
}
