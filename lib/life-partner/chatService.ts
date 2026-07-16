import { addDoc, collection, doc, getDoc, getDocs, orderBy, query, serverTimestamp, setDoc, where } from 'firebase/firestore'
import { db } from '@/lib/firebaseClient'
import { EmotionEngine } from './emotionEngine'
import { LanguageStyleDetector } from './languageStyleDetector'
import { LifePartnerPromptBuilder } from './promptBuilder'
import { MemoryService } from './memoryService'
import { RelationshipEngine } from './relationshipEngine'
import { callProvider } from './modelProviders'
import type { LifePartnerChatInput, LifePartnerChatResult, LifePartnerConversation, LifePartnerMessageRecord, LifePartnerProfile, LifePartnerProvider } from './types'

const emotionEngine = new EmotionEngine()
const languageStyleDetector = new LanguageStyleDetector()
const promptBuilder = new LifePartnerPromptBuilder()
const memoryService = new MemoryService()
const relationshipEngine = new RelationshipEngine()

function serializeTimestamp(value: any) {
  if (!value) return new Date().toISOString()
  return value?.toDate?.().toISOString?.() ?? value
}

function requireDb() {
  if (!db) throw new Error('Firebase is not configured.')
  return db
}

export class LifePartnerChatService {
  async chat(input: LifePartnerChatInput): Promise<LifePartnerChatResult> {
    const firestore = requireDb()
    const profileRef = doc(firestore, 'life_partner_profiles', input.userId)
    let profile = await getDoc(profileRef)

    if (!profile.exists()) {
      const initialProfile: LifePartnerProfile = {
        uid: input.userId,
        displayName: 'Life Partner',
        closeness: 20,
        emotionalState: 'shy',
        emotionalIntensity: 0.4,
        currentMood: 'curious',
        languagePreference: 'mixed',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        lastActiveAt: new Date().toISOString(),
      }
      await setDoc(profileRef, { ...initialProfile, createdAt: serverTimestamp(), updatedAt: serverTimestamp(), lastActiveAt: serverTimestamp() })
      profile = await getDoc(profileRef)
    }

    const profileData = profile.data() as Partial<LifePartnerProfile>
    const existingProfile: LifePartnerProfile = {
      uid: input.userId,
      displayName: profileData.displayName || 'Life Partner',
      closeness: profileData.closeness ?? 20,
      emotionalState: profileData.emotionalState ?? 'shy',
      emotionalIntensity: profileData.emotionalIntensity ?? 0.4,
      currentMood: profileData.currentMood ?? 'curious',
      languagePreference: profileData.languagePreference ?? 'mixed',
      createdAt: serializeTimestamp(profileData.createdAt),
      updatedAt: serializeTimestamp(profileData.updatedAt),
      lastActiveAt: serializeTimestamp(profileData.lastActiveAt),
    }

    const memories = await memoryService.loadMemories(input.userId)
    const recentMessages = (input.history ?? []).slice(-8)
    const languageStyle = languageStyleDetector.detect(input.message)
    const detectedEmotion = emotionEngine.detectEmotion(input.message)
    const updatedEmotion = emotionEngine.updateState(existingProfile.emotionalState, existingProfile.emotionalIntensity, detectedEmotion)
    const updatedCloseness = relationshipEngine.calculateCloseness(existingProfile, recentMessages, memories)

    const prompt = promptBuilder.build({
      profile: { ...existingProfile, closeness: updatedCloseness, emotionalState: updatedEmotion.emotion, emotionalIntensity: updatedEmotion.intensity, currentMood: detectedEmotion.emotion, languagePreference: languageStyle },
      memories,
      recentMessages,
      languageStyle,
      emotion: updatedEmotion.emotion,
    })

    const provider = this.selectProvider(input.provider)
    const reply = await this.callModel(prompt, input.message, provider)
    const safeReply = this.validateResponse(reply)
    const finalReply = safeReply

    const conversationRef = collection(firestore, 'life_partner_conversations')
    const conversationQuery = query(conversationRef, where('userId', '==', input.userId), orderBy('updatedAt', 'desc'))
    const conversationSnapshot = await getDocs(conversationQuery)
    let conversationId = conversationSnapshot.docs[0]?.id

    if (!conversationId) {
      const conversationDoc = await addDoc(conversationRef, {
        userId: input.userId,
        startedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        lastMessageAt: serverTimestamp(),
        status: 'active',
      })
      conversationId = conversationDoc.id
    }

    await addDoc(collection(firestore, 'life_partner_messages'), {
      userId: input.userId,
      conversationId,
      role: 'user',
      content: input.message,
      createdAt: serverTimestamp(),
      languageStyle,
      emotion: detectedEmotion.emotion,
    })

    await addDoc(collection(firestore, 'life_partner_messages'), {
      userId: input.userId,
      conversationId,
      role: 'assistant',
      content: finalReply,
      createdAt: serverTimestamp(),
      languageStyle,
      emotion: updatedEmotion.emotion,
    })

    await setDoc(profileRef, {
      uid: input.userId,
      displayName: existingProfile.displayName,
      closeness: updatedCloseness,
      emotionalState: updatedEmotion.emotion,
      emotionalIntensity: updatedEmotion.intensity,
      currentMood: detectedEmotion.emotion,
      languagePreference: languageStyle,
      updatedAt: serverTimestamp(),
      lastActiveAt: serverTimestamp(),
    }, { merge: true })

    await memoryService.extractAndStoreMemories(input.userId, input.message, memories)

    return {
      reply: finalReply,
      profile: {
        ...existingProfile,
        closeness: updatedCloseness,
        emotionalState: updatedEmotion.emotion,
        emotionalIntensity: updatedEmotion.intensity,
        currentMood: detectedEmotion.emotion,
        languagePreference: languageStyle,
      },
      memories: await memoryService.loadMemories(input.userId),
      conversationId: conversationId ?? input.userId,
      provider,
    }
  }

  private selectProvider(provider?: LifePartnerProvider): LifePartnerProvider {
    const requested = provider || (process.env.LIFE_PARTNER_PROVIDER as LifePartnerProvider | undefined)

    if (requested === 'gemini_flash' && process.env.GEMINI_API_KEY) {
      return 'gemini_flash'
    }

    if (process.env.GEMINI_API_KEY) {
      return 'gemini_flash'
    }

    throw new Error('Gemini provider unavailable. Please configure GEMINI_API_KEY.')
  }

  private async callModel(prompt: string, userMessage: string, provider: LifePartnerProvider) {
    const modelPrompt = `${prompt}\n\nUser: ${userMessage}`
    const reply = await callProvider(provider, modelPrompt)

    if (!reply || !reply.trim()) {
      throw new Error('Received empty response from Gemini.')
    }

    return reply.trim()
  }

  private validateResponse(reply: string) {
    const cleaned = (reply || '').replace(/\s+/g, ' ').trim()
    if (!cleaned) {
      throw new Error('Invalid response from Gemini provider.')
    }
    if (/json|system prompt|memory|score|reasoning/i.test(cleaned)) {
      throw new Error('Provider returned an invalid response.')
    }
    return cleaned
  }
}
