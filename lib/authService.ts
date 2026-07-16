'use client'

import { FacebookAuthProvider, GoogleAuthProvider, createUserWithEmailAndPassword, sendPasswordResetEmail, signInWithEmailAndPassword, signInWithPopup, updateProfile, type User } from 'firebase/auth'
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore'
import { auth, db } from '@/lib/firebaseClient'

function requireAuth() { if (!auth || !db) throw new Error('Authentication is not configured.'); return { auth, db } }
function messageFor(error: any) {
  const code = error?.code ?? ''
  if (code.includes('invalid-credential') || code.includes('wrong-password') || code.includes('user-not-found')) return 'The email or password is incorrect.'
  if (code.includes('email-already-in-use')) return 'An account already exists for this email. Try signing in instead.'
  if (code.includes('weak-password')) return 'Use a password with at least 6 characters.'
  if (code.includes('popup-closed-by-user')) return 'Sign-in was cancelled before it was completed.'
  if (code.includes('account-exists-with-different-credential')) return 'This email already uses a different sign-in method.'
  if (code.includes('operation-not-allowed')) return 'This sign-in method has not been enabled yet.'
  return 'Something went wrong. Please try again.'
}

async function createProfile(user: User, displayName?: string) {
  const { db } = requireAuth()
  const reference = doc(db, 'users', user.uid)
  const existing = await getDoc(reference)
  if (!existing.exists()) await setDoc(reference, { email: user.email ?? '', displayName: displayName || user.displayName || '', role: 'user', isActive: true, createdAt: serverTimestamp(), updatedAt: serverTimestamp() })
}

export async function register(email: string, password: string, displayName: string) {
  const { auth } = requireAuth(); const result = await createUserWithEmailAndPassword(auth, email, password)
  await updateProfile(result.user, { displayName }); await createProfile(result.user, displayName); return result.user
}
export async function login(email: string, password: string) { const { auth } = requireAuth(); return (await signInWithEmailAndPassword(auth, email, password)).user }
export async function socialLogin(providerName: 'google' | 'facebook') {
  const { auth } = requireAuth(); const provider = providerName === 'google' ? new GoogleAuthProvider() : new FacebookAuthProvider()
  const result = await signInWithPopup(auth, provider); await createProfile(result.user); return result.user
}
export async function resetPassword(email: string) { const { auth } = requireAuth(); await sendPasswordResetEmail(auth, email) }
export { messageFor }
