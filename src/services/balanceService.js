// src/services/balanceService.js
import {
  collection, addDoc, query, where,
  onSnapshot, serverTimestamp, orderBy,
} from 'firebase/firestore'
import { db } from '../firebase'

const SETTLEMENTS = 'settlements'

/** Record a settlement payment between two users in a group */
export async function recordSettlement({ groupId, fromUid, fromName, toUid, toName, amount }) {
  await addDoc(collection(db, SETTLEMENTS), {
    groupId,
    fromUid,
    fromName,
    toUid,
    toName,
    amount: Number(amount),
    createdAt: serverTimestamp(),
  })
}

/** Real-time listener for settlements in a group */
export function subscribeToSettlements(groupId, callback) {
  const q = query(
    collection(db, SETTLEMENTS),
    where('groupId', '==', groupId),
    orderBy('createdAt', 'desc')
  )
  return onSnapshot(q, snap => {
    callback(snap.docs.map(d => ({ id: d.id, ...d.data() })))
  })
}
