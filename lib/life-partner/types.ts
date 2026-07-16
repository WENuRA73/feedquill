export type LifePartnerLanguageStyle = 'sinhala' | 'singlish' | 'english' | 'mixed'
export type LifePartnerEmotion = 'calm' | 'curious' | 'warm' | 'shy' | 'playful' | 'comforting' | 'romantic'
export type LifePartnerProvider = 'gemini_flash'

export type LifePartnerProfile = {
  uid: string
  displayName?: string
  closeness: number
  emotionalState: LifePartnerEmotion
  emotionalIntensity: number
  currentMood: string
  languagePreference: LifePartnerLanguageStyle
  createdAt: string
  updatedAt: string
  lastActiveAt: string
}

export type LifePartnerMemory = {
  id: string
  userId: string
  content: string
  importance: number
  category: 'preference' | 'personal' | 'mood' | 'routine' | 'relationship' | 'context'
  createdAt: string
}

export type LifePartnerMessageRecord = {
  id: string
  userId: string
  conversationId: string
  role: 'user' | 'assistant'
  content: string
  createdAt: string
  languageStyle?: LifePartnerLanguageStyle
  emotion?: string
}

export type LifePartnerConversation = {
  id: string
  userId: string
  startedAt: string
  updatedAt: string
  lastMessageAt: string
  status: 'active' | 'archived'
}

export type LifePartnerChatInput = {
  userId: string
  message: string
  history?: Array<{ role: 'user' | 'assistant'; content: string }>
  profile?: Partial<LifePartnerProfile>
  provider?: LifePartnerProvider
}

export type LifePartnerChatResult = {
  reply: string
  profile: LifePartnerProfile
  memories: LifePartnerMemory[]
  conversationId: string
  provider?: string
}
