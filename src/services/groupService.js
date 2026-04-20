// src/services/groupService.js
import {
  collection, doc, addDoc, getDoc, getDocs,
  updateDoc, deleteDoc, query, where,
  serverTimestamp, arrayUnion, arrayRemove, onSnapshot,
} from 'firebase/firestore'
import { db } from '../firebase'

const GROUPS = 'groups'
const USERS  = 'users'

/** Create a new group */
export async function createGroup({ name, description, currency, createdBy, creatorName }) {
  const ref = await addDoc(collection(db, GROUPS), {
    name,
    description: description || '',
    currency:    currency || '₹',
    createdBy,
    members: [{
      uid:  createdBy,
      name: creatorName,
      role: 'admin',
    }],
    memberUids: [createdBy],
    totalExpenses: 0,
    createdAt:  serverTimestamp(),
    updatedAt:  serverTimestamp(),
  })
  return ref.id
}

/** Get a single group by ID */
export async function getGroup(groupId) {
  const snap = await getDoc(doc(db, GROUPS, groupId))
  if (!snap.exists()) throw new Error('Group not found')
  return { id: snap.id, ...snap.data() }
}

/** Real-time listener for a single group */
export function subscribeToGroup(groupId, callback) {
  return onSnapshot(doc(db, GROUPS, groupId), snap => {
    if (snap.exists()) callback({ id: snap.id, ...snap.data() })
  })
}

/** Real-time listener for all groups a user belongs to */
export function subscribeToUserGroups(uid, callback) {
  const q = query(collection(db, GROUPS), where('memberUids', 'array-contains', uid))
  return onSnapshot(q, snap => {
    const groups = snap.docs.map(d => ({ id: d.id, ...d.data() }))
    callback(groups)
  })
}

/** Update group name / description */
export async function updateGroup(groupId, updates) {
  await updateDoc(doc(db, GROUPS, groupId), {
    ...updates,
    updatedAt: serverTimestamp(),
  })
}

/** Add a member to a group by email (looks up users collection) */
export async function addMemberByEmail(groupId, email) {
  const q = query(collection(db, USERS), where('email', '==', email))
  const snap = await getDocs(q)
  if (snap.empty) throw new Error('No user found with that email. They must sign up first.')
  const user = { id: snap.docs[0].id, ...snap.docs[0].data() }

  const groupSnap = await getDoc(doc(db, GROUPS, groupId))
  if (groupSnap.data().memberUids?.includes(user.id)) {
    throw new Error('This person is already in the group.')
  }

  await updateDoc(doc(db, GROUPS, groupId), {
    members:    arrayUnion({ uid: user.id, name: user.name, role: 'member' }),
    memberUids: arrayUnion(user.id),
    updatedAt:  serverTimestamp(),
  })
  return user
}

/** Remove a member from a group */
export async function removeMember(groupId, member) {
  await updateDoc(doc(db, GROUPS, groupId), {
    members:    arrayRemove(member),
    memberUids: arrayRemove(member.uid),
    updatedAt:  serverTimestamp(),
  })
}

/** Delete a group entirely */
export async function deleteGroup(groupId) {
  await deleteDoc(doc(db, GROUPS, groupId))
}
