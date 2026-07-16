import type { LifePartnerEmotion } from './types'

export class EmotionEngine {
  detectEmotion(message: string): { emotion: LifePartnerEmotion; intensity: number; reason: string } {
    const lowered = message.toLowerCase()

    if (/(sad|upset|depressed|hurt|lonely|worried|stress|problem|bad mood)/.test(lowered)) {
      return { emotion: 'comforting', intensity: 0.9, reason: 'heartfelt concern' }
    }

    if (/(tired|sleepy|exhausted|busy|exam|class|work|project)/.test(lowered)) {
      return { emotion: 'calm', intensity: 0.7, reason: 'gentle care' }
    }

    if (/(love|miss|cute|sweet|kiss|romance|beautiful|handsome)/.test(lowered)) {
      return { emotion: 'romantic', intensity: 0.7, reason: 'soft affection' }
    }

    if (/(haha|joke|funny|laugh|play|game)/.test(lowered)) {
      return { emotion: 'playful', intensity: 0.6, reason: 'light teasing' }
    }

    if (/(hi|hello|morning|good morning|night|good night|how are you|what's up)/.test(lowered)) {
      return { emotion: 'curious', intensity: 0.5, reason: 'friendly greeting' }
    }

    if (/(angry|annoyed|hate|mad)/.test(lowered)) {
      return { emotion: 'warm', intensity: 0.8, reason: 'gentle reassurance' }
    }

    return { emotion: 'shy', intensity: 0.4, reason: 'soft response' }
  }

  updateState(currentEmotion: LifePartnerEmotion, currentIntensity: number, detected: { emotion: LifePartnerEmotion; intensity: number }) {
    const nextIntensity = Math.min(1, Math.max(0.2, currentIntensity * 0.7 + detected.intensity * 0.3))

    if (detected.emotion === 'romantic' && currentEmotion !== 'romantic') {
      return { emotion: 'romantic' as LifePartnerEmotion, intensity: nextIntensity }
    }

    if (detected.emotion === 'comforting' && currentEmotion !== 'comforting') {
      return { emotion: 'comforting' as LifePartnerEmotion, intensity: nextIntensity }
    }

    if (detected.emotion === 'playful' && currentEmotion !== 'playful') {
      return { emotion: 'playful' as LifePartnerEmotion, intensity: nextIntensity }
    }

    return { emotion: currentEmotion, intensity: nextIntensity }
  }
}
