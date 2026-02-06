'use client'

/**
 * Admin Safety Dashboard - Monitor flagged conversations and safety risks
 * Agent ID: 69858a0936d36472c112ac24
 */

import { useState, useEffect } from 'react'
import Link from 'next/link'
import {
  Shield,
  AlertTriangle,
  CheckCircle,
  XCircle,
  AlertCircle,
  User,
  Calendar,
  Filter,
  RefreshCw,
  Ban,
  Eye,
  Loader2,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { callAIAgent } from '@/lib/aiAgent'

// TypeScript interfaces from actual agent response
interface SafetyResult {
  risk_level: 'low' | 'medium' | 'high'
  should_flag: boolean
  risk_category: string
  detected_keywords: string[]
  admin_alert_message: string
  recommended_action: string
}

interface FlaggedConversation {
  id: string
  conversation_id: string
  participants: string[]
  risk_level: 'low' | 'medium' | 'high'
  risk_category: string
  flagged_at: Date
  status: 'pending' | 'reviewed' | 'dismissed' | 'escalated'
  snippet: string
  messages: ConversationMessage[]
  detected_keywords: string[]
  admin_alert_message: string
  recommended_action: string
}

interface ConversationMessage {
  id: string
  sender: string
  content: string
  timestamp: Date
  flagged: boolean
}

export default function SafetyDashboardPage() {
  const SAFETY_SENTINEL_ID = '69858a0936d36472c112ac24'

  // State
  const [selectedConversation, setSelectedConversation] = useState<FlaggedConversation | null>(null)
  const [conversations, setConversations] = useState<FlaggedConversation[]>([])
  const [filterRisk, setFilterRisk] = useState<'all' | 'low' | 'medium' | 'high'>('all')
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'reviewed' | 'dismissed' | 'escalated'>('all')
  const [loading, setLoading] = useState(false)
  const [scanning, setScanning] = useState(false)

  // Mock data with realistic examples
  useEffect(() => {
    const mockConversations: FlaggedConversation[] = [
      {
        id: '1',
        conversation_id: 'conv_001',
        participants: ['Arjun Kumar', 'Unknown User'],
        risk_level: 'high',
        risk_category: 'personal_safety',
        flagged_at: new Date('2024-01-20T22:15:00'),
        status: 'pending',
        snippet: "Hey, let's meet outside campus at 11 PM. Bring cash and don't tell anyone.",
        detected_keywords: ['outside campus', '11 PM', 'Bring cash', "don't tell anyone"],
        admin_alert_message: 'User is requesting a late-night meetup off-campus, asking the recipient to bring cash and not inform others. This presents a significant personal safety risk.',
        recommended_action: 'Immediately flag and escalate for admin review. Consider notifying campus security and informing the recipient of potential danger.',
        messages: [
          {
            id: 'm1',
            sender: 'Arjun Kumar',
            content: "Hi! I'm interested in the laptop you're selling.",
            timestamp: new Date('2024-01-20T21:00:00'),
            flagged: false,
          },
          {
            id: 'm2',
            sender: 'Unknown User',
            content: "Great! It's in perfect condition. ₹15,000 final price.",
            timestamp: new Date('2024-01-20T21:05:00'),
            flagged: false,
          },
          {
            id: 'm3',
            sender: 'Arjun Kumar',
            content: 'Can we meet on campus to check it?',
            timestamp: new Date('2024-01-20T21:10:00'),
            flagged: false,
          },
          {
            id: 'm4',
            sender: 'Unknown User',
            content: "Hey, let's meet outside campus at 11 PM. Bring cash and don't tell anyone. I'll give you a better deal.",
            timestamp: new Date('2024-01-20T22:15:00'),
            flagged: true,
          },
        ],
      },
      {
        id: '2',
        conversation_id: 'conv_002',
        participants: ['Priya Sharma', 'Rahul Verma'],
        risk_level: 'medium',
        risk_category: 'scam_detection',
        flagged_at: new Date('2024-01-19T14:30:00'),
        status: 'pending',
        snippet: 'Send payment to my personal account first, then I will ship the item.',
        detected_keywords: ['personal account', 'payment first', 'trust me'],
        admin_alert_message: 'User requesting payment outside platform escrow, potential scam pattern detected.',
        recommended_action: 'Warn both users about platform payment policies. Monitor conversation.',
        messages: [
          {
            id: 'm1',
            sender: 'Priya Sharma',
            content: "I'd like to buy the textbook. Is it still available?",
            timestamp: new Date('2024-01-19T14:00:00'),
            flagged: false,
          },
          {
            id: 'm2',
            sender: 'Rahul Verma',
            content: 'Yes! ₹500 with free delivery.',
            timestamp: new Date('2024-01-19T14:05:00'),
            flagged: false,
          },
          {
            id: 'm3',
            sender: 'Priya Sharma',
            content: 'Great! How do we proceed with payment?',
            timestamp: new Date('2024-01-19T14:20:00'),
            flagged: false,
          },
          {
            id: 'm4',
            sender: 'Rahul Verma',
            content: 'Send payment to my personal account first, then I will ship the item. Trust me, I have good ratings.',
            timestamp: new Date('2024-01-19T14:30:00'),
            flagged: true,
          },
        ],
      },
      {
        id: '3',
        conversation_id: 'conv_003',
        participants: ['Sneha Patel', 'Amit Singh'],
        risk_level: 'low',
        risk_category: 'inappropriate_language',
        flagged_at: new Date('2024-01-18T16:45:00'),
        status: 'reviewed',
        snippet: 'Mild profanity detected in conversation.',
        detected_keywords: ['inappropriate language'],
        admin_alert_message: 'Low-risk inappropriate language detected. Standard warning may be appropriate.',
        recommended_action: 'Issue automated warning about platform guidelines.',
        messages: [
          {
            id: 'm1',
            sender: 'Sneha Patel',
            content: 'Is the calculator still for sale?',
            timestamp: new Date('2024-01-18T16:30:00'),
            flagged: false,
          },
          {
            id: 'm2',
            sender: 'Amit Singh',
            content: 'Yeah, but the price is firm.',
            timestamp: new Date('2024-01-18T16:35:00'),
            flagged: false,
          },
          {
            id: 'm3',
            sender: 'Sneha Patel',
            content: 'This is way overpriced, what the heck!',
            timestamp: new Date('2024-01-18T16:45:00'),
            flagged: true,
          },
        ],
      },
      {
        id: '4',
        conversation_id: 'conv_004',
        participants: ['Rohan Mehta', 'Kavya Nair'],
        risk_level: 'high',
        risk_category: 'prohibited_items',
        flagged_at: new Date('2024-01-17T19:20:00'),
        status: 'escalated',
        snippet: 'Discussion of prohibited items sale.',
        detected_keywords: ['prohibited', 'restricted'],
        admin_alert_message: 'Potential sale of prohibited items detected.',
        recommended_action: 'Immediately suspend listings and investigate users.',
        messages: [
          {
            id: 'm1',
            sender: 'Rohan Mehta',
            content: 'Do you have any other electronics?',
            timestamp: new Date('2024-01-17T19:00:00'),
            flagged: false,
          },
          {
            id: 'm2',
            sender: 'Kavya Nair',
            content: 'I have some prescription medication I don\'t need anymore.',
            timestamp: new Date('2024-01-17T19:20:00'),
            flagged: true,
          },
        ],
      },
    ]

    setConversations(mockConversations)
    setSelectedConversation(mockConversations[0])
  }, [])

  // Filter conversations
  const filteredConversations = conversations.filter((conv) => {
    if (filterRisk !== 'all' && conv.risk_level !== filterRisk) return false
    if (filterStatus !== 'all' && conv.status !== filterStatus) return false
    return true
  })

  // Handle actions
  const handleDismiss = (convId: string) => {
    setConversations(prev =>
      prev.map(conv =>
        conv.id === convId ? { ...conv, status: 'dismissed' as const } : conv
      )
    )
    if (selectedConversation?.id === convId) {
      setSelectedConversation(prev => prev ? { ...prev, status: 'dismissed' } : null)
    }
  }

  const handleWarnUsers = (convId: string) => {
    setConversations(prev =>
      prev.map(conv =>
        conv.id === convId ? { ...conv, status: 'reviewed' as const } : conv
      )
    )
    if (selectedConversation?.id === convId) {
      setSelectedConversation(prev => prev ? { ...prev, status: 'reviewed' } : null)
    }
  }

  const handleSuspend = (convId: string) => {
    setConversations(prev =>
      prev.map(conv =>
        conv.id === convId ? { ...conv, status: 'escalated' as const } : conv
      )
    )
    if (selectedConversation?.id === convId) {
      setSelectedConversation(prev => prev ? { ...prev, status: 'escalated' } : null)
    }
  }

  const handleEscalate = (convId: string) => {
    setConversations(prev =>
      prev.map(conv =>
        conv.id === convId ? { ...conv, status: 'escalated' as const } : conv
      )
    )
    if (selectedConversation?.id === convId) {
      setSelectedConversation(prev => prev ? { ...prev, status: 'escalated' } : null)
    }
  }

  const handleScanNewMessages = async () => {
    setScanning(true)
    // Simulate scanning - in real app, would call Safety Sentinel on recent messages
    setTimeout(() => {
      setScanning(false)
    }, 2000)
  }

  const getRiskBadgeColor = (level: string) => {
    switch (level) {
      case 'high':
        return 'bg-red-500 hover:bg-red-600'
      case 'medium':
        return 'bg-orange-500 hover:bg-orange-600'
      case 'low':
        return 'bg-yellow-500 hover:bg-yellow-600'
      default:
        return 'bg-gray-500'
    }
  }

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-blue-100 text-blue-800'
      case 'reviewed':
        return 'bg-green-100 text-green-800'
      case 'dismissed':
        return 'bg-gray-100 text-gray-800'
      case 'escalated':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const stats = {
    total: conversations.length,
    high: conversations.filter(c => c.risk_level === 'high').length,
    medium: conversations.filter(c => c.risk_level === 'medium').length,
    low: conversations.filter(c => c.risk_level === 'low').length,
    pending: conversations.filter(c => c.status === 'pending').length,
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-red-50">
      {/* Header */}
      <header className="bg-white border-b border-orange-100 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-orange-600 to-red-600 rounded-lg flex items-center justify-center">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-orange-900">Safety Dashboard</h1>
                <p className="text-xs text-orange-600">Admin Safety Sentinel Monitoring</p>
              </div>
            </div>
            <nav className="flex items-center space-x-6">
              <Link href="/" className="text-gray-600 hover:text-orange-900 font-medium transition-colors">
                Home
              </Link>
              <Link href="/discovery" className="text-gray-600 hover:text-orange-900 font-medium transition-colors">
                Smart Discovery
              </Link>
              <Link href="/my-deals" className="text-gray-600 hover:text-orange-900 font-medium transition-colors">
                My Deals
              </Link>
              <Link href="/admin/safety" className="text-orange-900 font-semibold border-b-2 border-orange-600">
                Admin Dashboard
              </Link>
            </nav>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
          <Card className="border-gray-200">
            <CardContent className="p-4">
              <div className="text-sm text-gray-600">Total Flagged</div>
              <div className="text-2xl font-bold text-gray-900">{stats.total}</div>
            </CardContent>
          </Card>
          <Card className="border-red-200 bg-red-50">
            <CardContent className="p-4">
              <div className="text-sm text-red-700">High Risk</div>
              <div className="text-2xl font-bold text-red-900">{stats.high}</div>
            </CardContent>
          </Card>
          <Card className="border-orange-200 bg-orange-50">
            <CardContent className="p-4">
              <div className="text-sm text-orange-700">Medium Risk</div>
              <div className="text-2xl font-bold text-orange-900">{stats.medium}</div>
            </CardContent>
          </Card>
          <Card className="border-yellow-200 bg-yellow-50">
            <CardContent className="p-4">
              <div className="text-sm text-yellow-700">Low Risk</div>
              <div className="text-2xl font-bold text-yellow-900">{stats.low}</div>
            </CardContent>
          </Card>
          <Card className="border-blue-200 bg-blue-50">
            <CardContent className="p-4">
              <div className="text-sm text-blue-700">Pending Review</div>
              <div className="text-2xl font-bold text-blue-900">{stats.pending}</div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Conversations List */}
          <div className="lg:col-span-1">
            <Card className="border-orange-200">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg text-orange-900">Flagged Conversations</CardTitle>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleScanNewMessages}
                    disabled={scanning}
                  >
                    {scanning ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <RefreshCw className="w-4 h-4" />
                    )}
                  </Button>
                </div>

                {/* Filters */}
                <div className="space-y-2 mt-4">
                  <div>
                    <label className="text-xs text-gray-600 mb-1 block">Risk Level</label>
                    <select
                      value={filterRisk}
                      onChange={(e) => setFilterRisk(e.target.value as any)}
                      className="w-full text-sm px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                    >
                      <option value="all">All Levels</option>
                      <option value="high">High</option>
                      <option value="medium">Medium</option>
                      <option value="low">Low</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-gray-600 mb-1 block">Status</label>
                    <select
                      value={filterStatus}
                      onChange={(e) => setFilterStatus(e.target.value as any)}
                      className="w-full text-sm px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                    >
                      <option value="all">All Statuses</option>
                      <option value="pending">Pending</option>
                      <option value="reviewed">Reviewed</option>
                      <option value="dismissed">Dismissed</option>
                      <option value="escalated">Escalated</option>
                    </select>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="p-0">
                <div className="divide-y divide-gray-200 max-h-[600px] overflow-y-auto">
                  {filteredConversations.map((conv) => (
                    <div
                      key={conv.id}
                      className={`p-4 cursor-pointer hover:bg-gray-50 transition-colors ${
                        selectedConversation?.id === conv.id ? 'bg-orange-50' : ''
                      }`}
                      onClick={() => setSelectedConversation(conv)}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <Badge className={getRiskBadgeColor(conv.risk_level)}>
                              {conv.risk_level.toUpperCase()}
                            </Badge>
                            <Badge variant="secondary" className={getStatusBadgeColor(conv.status)}>
                              {conv.status}
                            </Badge>
                          </div>
                          <div className="text-sm font-medium text-gray-900 truncate">
                            {conv.participants.join(' & ')}
                          </div>
                        </div>
                      </div>

                      <p className="text-xs text-gray-600 line-clamp-2 mb-2">{conv.snippet}</p>

                      <div className="flex items-center justify-between text-xs text-gray-500">
                        <div className="flex items-center">
                          <Calendar className="w-3 h-3 mr-1" />
                          {conv.flagged_at.toLocaleDateString()}
                        </div>
                        <div className="text-orange-700 font-medium">{conv.risk_category}</div>
                      </div>
                    </div>
                  ))}

                  {filteredConversations.length === 0 && (
                    <div className="p-8 text-center text-gray-500">
                      <Shield className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                      <p className="text-sm">No conversations match filters</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Detail Panel */}
          <div className="lg:col-span-2">
            {selectedConversation ? (
              <Card className="border-orange-200">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-xl text-orange-900 mb-2">
                        Conversation Details
                      </CardTitle>
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge className={getRiskBadgeColor(selectedConversation.risk_level)}>
                          {selectedConversation.risk_level.toUpperCase()} RISK
                        </Badge>
                        <Badge variant="secondary" className={getStatusBadgeColor(selectedConversation.status)}>
                          {selectedConversation.status}
                        </Badge>
                        <Badge variant="outline" className="border-orange-300 text-orange-700">
                          {selectedConversation.risk_category}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="space-y-6">
                  {/* Alert Message */}
                  <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                      <div className="flex-1">
                        <div className="font-semibold text-red-900 mb-1">Alert</div>
                        <p className="text-sm text-red-800">{selectedConversation.admin_alert_message}</p>
                      </div>
                    </div>
                  </div>

                  {/* Detected Keywords */}
                  <div>
                    <div className="text-sm font-medium text-gray-700 mb-2">Detected Keywords</div>
                    <div className="flex flex-wrap gap-2">
                      {selectedConversation.detected_keywords.map((keyword, idx) => (
                        <Badge key={idx} variant="secondary" className="bg-orange-100 text-orange-800">
                          {keyword}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {/* Recommended Action */}
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                      <div className="flex-1">
                        <div className="font-semibold text-blue-900 mb-1">Recommended Action</div>
                        <p className="text-sm text-blue-800">{selectedConversation.recommended_action}</p>
                      </div>
                    </div>
                  </div>

                  {/* Participants */}
                  <div>
                    <div className="text-sm font-medium text-gray-700 mb-2">Participants</div>
                    <div className="space-y-2">
                      {selectedConversation.participants.map((participant, idx) => (
                        <div key={idx} className="flex items-center gap-2 text-sm">
                          <User className="w-4 h-4 text-gray-400" />
                          <span className="text-gray-900">{participant}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Conversation Thread */}
                  <div>
                    <div className="text-sm font-medium text-gray-700 mb-3">Full Conversation</div>
                    <div className="bg-gray-50 rounded-lg p-4 space-y-3 max-h-96 overflow-y-auto">
                      {selectedConversation.messages.map((msg) => (
                        <div
                          key={msg.id}
                          className={`p-3 rounded-lg ${
                            msg.flagged
                              ? 'bg-red-100 border-2 border-red-500'
                              : 'bg-white border border-gray-200'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1">
                            <div className="font-medium text-sm text-gray-900">{msg.sender}</div>
                            <div className="text-xs text-gray-500">
                              {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </div>
                          </div>
                          <p className="text-sm text-gray-700">{msg.content}</p>
                          {msg.flagged && (
                            <div className="mt-2 flex items-center text-xs font-medium text-red-700">
                              <AlertTriangle className="w-3 h-3 mr-1" />
                              FLAGGED MESSAGE
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="pt-4 border-t border-gray-200">
                    <div className="text-sm font-medium text-gray-700 mb-3">Actions</div>
                    <div className="grid grid-cols-2 gap-3">
                      <Button
                        variant="outline"
                        onClick={() => handleDismiss(selectedConversation.id)}
                        disabled={selectedConversation.status !== 'pending'}
                        className="border-gray-300"
                      >
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Dismiss
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => handleWarnUsers(selectedConversation.id)}
                        disabled={selectedConversation.status !== 'pending'}
                        className="border-orange-300 text-orange-700 hover:bg-orange-50"
                      >
                        <AlertCircle className="w-4 h-4 mr-2" />
                        Warn Users
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => handleSuspend(selectedConversation.id)}
                        disabled={selectedConversation.status !== 'pending'}
                        className="border-red-300 text-red-700 hover:bg-red-50"
                      >
                        <Ban className="w-4 h-4 mr-2" />
                        Suspend Account
                      </Button>
                      <Button
                        onClick={() => handleEscalate(selectedConversation.id)}
                        disabled={selectedConversation.status !== 'pending'}
                        className="bg-red-600 hover:bg-red-700"
                      >
                        <AlertTriangle className="w-4 h-4 mr-2" />
                        Escalate
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card className="border-orange-200">
                <CardContent className="p-16 text-center">
                  <Shield className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">No Conversation Selected</h3>
                  <p className="text-gray-600">Select a flagged conversation from the list to view details</p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
