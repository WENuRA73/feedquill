import type { LifePartnerMemory, LifePartnerProfile } from './types'

export class RelationshipEngine {
  calculateCloseness(profile: LifePartnerProfile, recentMessages: Array<{ role: 'user' | 'assistant'; content: string }>, memories: LifePartnerMemory[]) {
    const base = profile.closeness ?? 20
    let score = base

    const positiveSignals = /(hi|hello|thanks|thank|love|miss|cute|sweet|good morning|good night|okay|sorry|happy|smile|care|support|rest|sleep)/i
    const emotionalSignals = /(sad|upset|tired|stress|busy|problem|depressed|worried|love|miss)/i

    recentMessages.forEach((message) => {
      if (message.role !== 'user') return
      if (positiveSignals.test(message.content)) score += 2
      if (emotionalSignals.test(message.content)) score += 1.5
      if (message.content.length > 20) score += 1
    })

    memories.forEach((memory) => {
      score += memory.importance * 2
    })

    if (profile.emotionalState === 'romantic') {
      score += 3
    }

    return Math.max(0, Math.min(100, Math.round(score)))
  }
}
