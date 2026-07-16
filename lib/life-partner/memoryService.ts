import { addDoc, collection, deleteDoc, doc, getDocs, orderBy, query, serverTimestamp, where } from 'firebase/firestore'
import { db } from '@/lib/firebaseClient'
import type { LifePartnerMemory } from './types'

function uid() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`
}

export class MemoryService {
  async loadMemories(userId: string): Promise<LifePartnerMemory[]> {
    if (!db) return []

    try {
      const collectionRef = collection(db, 'life_partner_memories')
      const snapshot = await getDocs(query(collectionRef, where('userId', '==', userId), orderBy('createdAt', 'desc')))
      return snapshot.docs.map((docItem) => ({
        id: docItem.id,
        userId: docItem.data().userId,
        content: docItem.data().content,
        importance: docItem.data().importance ?? 0.5,
        category: docItem.data().category ?? 'context',
        createdAt: docItem.data().createdAt?.toDate?.().toISOString?.() ?? new Date().toISOString(),
      }))
    } catch {
      return []
    }
  }

  async extractAndStoreMemories(userId: string, message: string, existingMemories: LifePartnerMemory[]) {
    const extracted: LifePartnerMemory[] = []
    const lower = message.toLowerCase()

    if (/my name is ([a-zA-Z\s]+)/.test(message)) {
      const name = message.match(/my name is ([a-zA-Z\s]+)/)?.[1]?.trim()
      if (name) {
        extracted.push({ id: uid(), userId, content: `User's name is ${name}.`, importance: 0.95, category: 'personal', createdAt: new Date().toISOString() })
      }
    }

    if (/(i like|i love|favorite|favourite|enjoy|prefer) ([a-zA-Z0-9\s]+)/.test(lower)) {
      const detail = message.match(/(i like|i love|favorite|favourite|enjoy|prefer) ([a-zA-Z0-9\s]+)/)?.[2]?.trim()
      if (detail) {
        extracted.push({ id: uid(), userId, content: `User likes ${detail}.`, importance: 0.8, category: 'preference', createdAt: new Date().toISOString() })
      }
    }

    if (/(work|study|job|class|exam|project) ([a-zA-Z0-9\s]+)/.test(lower)) {
      const detail = message.match(/(work|study|job|class|exam|project) ([a-zA-Z0-9\s]+)/)?.[2]?.trim()
      if (detail) {
        extracted.push({ id: uid(), userId, content: `User mentioned ${detail}.`, importance: 0.7, category: 'context', createdAt: new Date().toISOString() })
      }
    }

    if (/(sad|tired|busy|upset|stress|happy|excited|nervous|worried)/.test(lower)) {
      extracted.push({ id: uid(), userId, content: `User shared an emotional state: ${message.trim()}.`, importance: 0.75, category: 'mood', createdAt: new Date().toISOString() })
    }

    const deduped = extracted.filter((entry) => !existingMemories.some((memory) => memory.content.toLowerCase() === entry.content.toLowerCase()))

    if (!db || deduped.length === 0) return deduped

    for (const memory of deduped) {
      try {
        await addDoc(collection(db, 'life_partner_memories'), {
          ...memory,
          createdAt: serverTimestamp(),
        })
      } catch {
        // ignore storage failures
      }
    }

    return deduped
  }

  async deleteMemory(userId: string, memoryId: string) {
    if (!db) return false

    try {
      await deleteDoc(doc(db, 'life_partner_memories', memoryId))
      return true
    } catch {
      return false
    }
  }
}
