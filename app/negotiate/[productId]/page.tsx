'use client'

/**
 * AI Negotiation Interface - Full-screen chat interface with negotiation agent
 * Agent ID: 698589eba791e6e318b8de61
 */

import { useState, useEffect, useRef } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Send, Loader2, CheckCircle, XCircle, TrendingDown, MessageSquare } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { callAIAgent } from '@/lib/aiAgent'

// TypeScript interfaces from actual agent response
interface NegotiationResult {
  negotiation_status: string
  current_price: number
  message_to_buyer: string
  message_to_seller: string
  round_number: number
  next_action: string
}

interface ChatMessage {
  id: string
  role: 'user' | 'ai' | 'system'
  content: string
  price?: number
  timestamp: Date
}

interface Product {
  product_id: string
  title: string
  price: number
  original_price: number
  condition: string
  location: string
  seller_name: string
  seller_trust_score: number
  category: string
  description: string
}

export default function NegotiatePage() {
  const params = useParams()
  const router = useRouter()
  const productId = params.productId as string
  const chatEndRef = useRef<HTMLDivElement>(null)

  const NEGOTIATION_AGENT_ID = '698589eba791e6e318b8de61'

  // State
  const [product, setProduct] = useState<Product | null>(null)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [inputMessage, setInputMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [currentPrice, setCurrentPrice] = useState(0)
  const [roundNumber, setRoundNumber] = useState(0)
  const [negotiationStatus, setNegotiationStatus] = useState<string>('active')
  const [dealConfirmed, setDealConfirmed] = useState(false)

  // Mock product data (in real app, fetch from API)
  useEffect(() => {
    const mockProducts: Record<string, Product> = {
      '240512c001': {
        product_id: '240512c001',
        title: 'Casio FX-82ES Plus Scientific Calculator',
        price: 450,
        original_price: 450,
        condition: 'used',
        location: 'Block C hostel',
        seller_name: 'Rahul K.',
        seller_trust_score: 4.8,
        category: 'Electronics',
        description: 'Fully functional scientific calculator, great for engineering students. Minor scratches on back.',
      },
      '240512c002': {
        product_id: '240512c002',
        title: 'Introduction to Algorithms (Cormen)',
        price: 650,
        original_price: 650,
        condition: 'good',
        location: 'Block A hostel',
        seller_name: 'Priya S.',
        seller_trust_score: 4.9,
        category: 'Books',
        description: 'Standard textbook for algorithms course. Some highlighting but all pages intact.',
      },
      '240512c003': {
        product_id: '240512c003',
        title: 'Wireless Mouse - Logitech',
        price: 280,
        original_price: 280,
        condition: 'like new',
        location: 'Block D hostel',
        seller_name: 'Amit P.',
        seller_trust_score: 4.7,
        category: 'Electronics',
        description: 'Barely used wireless mouse with USB receiver. Battery included.',
      },
    }

    const foundProduct = mockProducts[productId]
    if (foundProduct) {
      setProduct(foundProduct)
      setCurrentPrice(foundProduct.price)
      setMessages([
        {
          id: '1',
          role: 'system',
          content: `AI Negotiation started for "${foundProduct.title}". Listed price: ₹${foundProduct.price}. Make your first offer!`,
          timestamp: new Date(),
        },
      ])
    }
  }, [productId])

  // Auto-scroll to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Send message to negotiation agent
  const handleSendMessage = async (message: string, isQuickAction = false) => {
    if (!message.trim() || loading || !product) return

    setLoading(true)

    // Add user message
    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: message,
      timestamp: new Date(),
    }
    setMessages(prev => [...prev, userMsg])
    setInputMessage('')

    try {
      // Call negotiation agent
      const result = await callAIAgent(message, NEGOTIATION_AGENT_ID)

      if (result.success && result.response.status === 'success') {
        const negotiationData = result.response.result as NegotiationResult

        // Update state
        setCurrentPrice(negotiationData.current_price)
        setRoundNumber(negotiationData.round_number)
        setNegotiationStatus(negotiationData.negotiation_status)

        // Add AI response
        const aiMsg: ChatMessage = {
          id: (Date.now() + 1).toString(),
          role: 'ai',
          content: negotiationData.message_to_buyer,
          price: negotiationData.current_price,
          timestamp: new Date(),
        }
        setMessages(prev => [...prev, aiMsg])

        // Check if deal is reached
        if (negotiationData.negotiation_status === 'deal_accepted' ||
            negotiationData.negotiation_status === 'agreement_reached') {
          setNegotiationStatus('success')
        }
      } else {
        // Error handling
        const errorMsg: ChatMessage = {
          id: (Date.now() + 1).toString(),
          role: 'system',
          content: result.error || 'Failed to get response from negotiation agent. Please try again.',
          timestamp: new Date(),
        }
        setMessages(prev => [...prev, errorMsg])
      }
    } catch (error) {
      const errorMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'system',
        content: 'Network error. Please check your connection and try again.',
        timestamp: new Date(),
      }
      setMessages(prev => [...prev, errorMsg])
    } finally {
      setLoading(false)
    }
  }

  const handleQuickAction = (action: string) => {
    if (!product) return

    const messages: Record<string, string> = {
      accept: `I accept the current offer of ₹${currentPrice}`,
      counter50: `I'd like to counter with ₹${currentPrice + 50}`,
      counter100: `I'd like to counter with ₹${currentPrice + 100}`,
      walkaway: 'I think this price is too high. I\'ll pass on this deal.',
    }

    handleSendMessage(messages[action], true)
  }

  const handleConfirmDeal = () => {
    setDealConfirmed(true)
    const confirmMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'system',
      content: `Deal confirmed at ₹${currentPrice}! You saved ₹${product!.original_price - currentPrice}. Seller will be notified.`,
      timestamp: new Date(),
    }
    setMessages(prev => [...prev, confirmMsg])
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-purple-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading product...</p>
        </div>
      </div>
    )
  }

  const pricePercentage = ((currentPrice - product.original_price * 0.7) / (product.original_price * 0.3)) * 100

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-4 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="sm" onClick={() => router.back()}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
            <div>
              <h1 className="text-lg font-bold text-gray-900">AI Negotiation</h1>
              <p className="text-xs text-gray-500">Round {roundNumber}</p>
            </div>
          </div>
          <Badge className={negotiationStatus === 'success' ? 'bg-green-500' : 'bg-purple-600'}>
            {negotiationStatus === 'success' ? 'Deal Reached' : 'Negotiating'}
          </Badge>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* Product Summary Sidebar */}
        <aside className="w-80 bg-white border-r border-gray-200 p-4 overflow-y-auto">
          <Card className="border-purple-200">
            <div className="h-48 bg-gradient-to-br from-purple-100 to-green-100 flex items-center justify-center">
              <div className="text-7xl opacity-20">
                {product.category === 'Electronics' ? '📱' : product.category === 'Books' ? '📚' : '🪑'}
              </div>
            </div>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">{product.title}</CardTitle>
              <div className="flex items-center justify-between mt-2">
                <div>
                  <div className="text-xs text-gray-500">Listed Price</div>
                  <div className="text-2xl font-bold text-gray-400 line-through">
                    ₹{product.original_price}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-gray-500">Current Offer</div>
                  <div className="text-3xl font-bold text-purple-700">
                    ₹{currentPrice}
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div>
                  <div className="text-xs text-gray-500 mb-2">Price Progress</div>
                  <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-green-500 to-purple-600 transition-all duration-500"
                      style={{ width: `${Math.max(0, Math.min(100, pricePercentage))}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>Great Deal</span>
                    <span>Listed Price</span>
                  </div>
                </div>

                <div className="pt-3 border-t">
                  <div className="text-xs text-gray-500">Potential Savings</div>
                  <div className="text-2xl font-bold text-green-600">
                    ₹{product.original_price - currentPrice}
                  </div>
                </div>

                <div className="pt-3 border-t">
                  <div className="text-xs text-gray-500 mb-2">Seller Info</div>
                  <div className="flex items-center justify-between">
                    <div className="font-medium text-sm">{product.seller_name}</div>
                    <div className="flex items-center text-sm">
                      <span className="text-yellow-500 mr-1">★</span>
                      <span className="font-semibold">{product.seller_trust_score}</span>
                    </div>
                  </div>
                  <div className="text-xs text-gray-600 mt-1">{product.location}</div>
                </div>

                <div className="pt-3 border-t">
                  <div className="text-xs text-gray-500 mb-1">Condition</div>
                  <Badge variant="secondary" className="bg-green-100 text-green-800">
                    {product.condition}
                  </Badge>
                </div>

                <div className="pt-3 border-t">
                  <div className="text-xs text-gray-500 mb-1">Description</div>
                  <p className="text-sm text-gray-700">{product.description}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {(negotiationStatus === 'success' || negotiationStatus === 'agreement_reached') && !dealConfirmed && (
            <Button
              className="w-full mt-4 bg-green-600 hover:bg-green-700"
              size="lg"
              onClick={handleConfirmDeal}
            >
              <CheckCircle className="w-5 h-5 mr-2" />
              Confirm Deal at ₹{currentPrice}
            </Button>
          )}
        </aside>

        {/* Chat Area */}
        <main className="flex-1 flex flex-col">
          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {messages.map((msg) => (
              <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-2xl ${msg.role === 'system' ? 'w-full' : ''}`}>
                  {msg.role === 'system' && (
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-center">
                      <p className="text-sm text-blue-800">{msg.content}</p>
                    </div>
                  )}

                  {msg.role === 'user' && (
                    <div className="bg-purple-600 text-white rounded-2xl rounded-tr-sm px-4 py-3">
                      <p className="text-sm">{msg.content}</p>
                      <p className="text-xs text-purple-200 mt-1">
                        {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  )}

                  {msg.role === 'ai' && (
                    <div className="bg-white border border-gray-200 rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm">
                      <div className="flex items-center mb-2">
                        <div className="w-6 h-6 bg-purple-100 rounded-full flex items-center justify-center mr-2">
                          <MessageSquare className="w-3 h-3 text-purple-600" />
                        </div>
                        <span className="text-xs font-semibold text-purple-700">AI Negotiator</span>
                      </div>
                      <p className="text-sm text-gray-800">{msg.content}</p>
                      {msg.price && (
                        <div className="mt-2 pt-2 border-t border-gray-100">
                          <div className="text-xs text-gray-500">Counter Offer:</div>
                          <div className="text-xl font-bold text-purple-700">₹{msg.price}</div>
                        </div>
                      )}
                      <p className="text-xs text-gray-400 mt-1">
                        {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="bg-white border border-gray-200 rounded-2xl px-4 py-3">
                  <div className="flex items-center space-x-2">
                    <Loader2 className="w-4 h-4 animate-spin text-purple-600" />
                    <span className="text-sm text-gray-600">AI is thinking...</span>
                  </div>
                </div>
              </div>
            )}

            <div ref={chatEndRef} />
          </div>

          {/* Quick Actions */}
          {!dealConfirmed && negotiationStatus !== 'success' && (
            <div className="px-6 py-3 bg-gray-100 border-t border-gray-200">
              <div className="text-xs text-gray-600 mb-2">Quick Actions:</div>
              <div className="flex gap-2 flex-wrap">
                <Button
                  size="sm"
                  variant="outline"
                  className="border-green-500 text-green-700 hover:bg-green-50"
                  onClick={() => handleQuickAction('accept')}
                  disabled={loading}
                >
                  <CheckCircle className="w-3 h-3 mr-1" />
                  Accept ₹{currentPrice}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="border-purple-500 text-purple-700 hover:bg-purple-50"
                  onClick={() => handleQuickAction('counter50')}
                  disabled={loading}
                >
                  <TrendingDown className="w-3 h-3 mr-1" />
                  Counter -₹50
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="border-purple-500 text-purple-700 hover:bg-purple-50"
                  onClick={() => handleQuickAction('counter100')}
                  disabled={loading}
                >
                  <TrendingDown className="w-3 h-3 mr-1" />
                  Counter -₹100
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="border-red-500 text-red-700 hover:bg-red-50"
                  onClick={() => handleQuickAction('walkaway')}
                  disabled={loading}
                >
                  <XCircle className="w-3 h-3 mr-1" />
                  Walk Away
                </Button>
              </div>
            </div>
          )}

          {/* Input Area */}
          {!dealConfirmed && (
            <div className="p-4 bg-white border-t border-gray-200">
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  handleSendMessage(inputMessage)
                }}
                className="flex gap-3"
              >
                <Input
                  placeholder="Type your message or offer... (e.g., 'I'd like to offer ₹380')"
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  disabled={loading}
                  className="flex-1 h-12 border-purple-200 focus:border-purple-500"
                />
                <Button
                  type="submit"
                  disabled={loading || !inputMessage.trim()}
                  className="bg-purple-600 hover:bg-purple-700 h-12 px-6"
                >
                  {loading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <>
                      <Send className="w-5 h-5 mr-2" />
                      Send
                    </>
                  )}
                </Button>
              </form>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
