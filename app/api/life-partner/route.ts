import { NextRequest, NextResponse } from 'next/server'
import { LifePartnerChatService } from '@/lib/life-partner/chatService'

export async function POST(request: NextRequest) {
  try {
    const payload = await request.json()
    const chatService = new LifePartnerChatService()
    const result = await chatService.chat(payload)
    return NextResponse.json(result)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown server error.'
    return NextResponse.json({
      error: message,
      reply: 'Sorry, the AI provider is unavailable right now. Please try again later.',
      profile: null,
      memories: [],
      conversationId: 'guest',
      provider: process.env.GEMINI_API_KEY ? 'gemini_flash' : 'fallback',
    }, { status: 500 })
  }
}
