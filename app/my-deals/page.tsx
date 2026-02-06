'use client'

/**
 * My Deals Page - View active and completed negotiations
 */

import Link from 'next/link'
import { MessageSquare, CheckCircle, Clock, TrendingDown, MapPin, Package } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

interface Deal {
  id: string
  product_id: string
  title: string
  original_price: number
  final_price: number
  savings: number
  status: 'negotiating' | 'completed' | 'pending_confirmation'
  seller: string
  location: string
  updated_at: Date
  category: string
}

export default function MyDealsPage() {
  const deals: Deal[] = [
    {
      id: '1',
      product_id: '240512c001',
      title: 'Casio FX-82ES Plus Scientific Calculator',
      original_price: 450,
      final_price: 410,
      savings: 40,
      status: 'completed',
      seller: 'Rahul K.',
      location: 'Block C hostel',
      updated_at: new Date('2024-01-19T14:30:00'),
      category: 'Electronics',
    },
    {
      id: '2',
      product_id: '240512c002',
      title: 'Introduction to Algorithms (Cormen)',
      original_price: 650,
      final_price: 580,
      savings: 70,
      status: 'negotiating',
      seller: 'Priya S.',
      location: 'Block A hostel',
      updated_at: new Date('2024-01-20T10:15:00'),
      category: 'Books',
    },
    {
      id: '3',
      product_id: '240512c003',
      title: 'Wireless Mouse - Logitech',
      original_price: 280,
      final_price: 250,
      savings: 30,
      status: 'pending_confirmation',
      seller: 'Amit P.',
      location: 'Block D hostel',
      updated_at: new Date('2024-01-20T16:45:00'),
      category: 'Electronics',
    },
  ]

  const activeDeals = deals.filter(d => d.status === 'negotiating' || d.status === 'pending_confirmation')
  const completedDeals = deals.filter(d => d.status === 'completed')
  const totalSavings = completedDeals.reduce((sum, deal) => sum + deal.savings, 0)

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-green-50">
      {/* Header */}
      <header className="bg-white border-b border-purple-100 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-purple-800 rounded-lg flex items-center justify-center">
                <Package className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-purple-900">My Deals</h1>
                <p className="text-xs text-purple-600">Track your negotiations and purchases</p>
              </div>
            </div>
            <nav className="flex items-center space-x-6">
              <Link href="/" className="text-gray-600 hover:text-purple-900 font-medium transition-colors">
                Home
              </Link>
              <Link href="/discovery" className="text-gray-600 hover:text-purple-900 font-medium transition-colors">
                Smart Discovery
              </Link>
              <Link href="/my-deals" className="text-purple-900 font-semibold border-b-2 border-purple-600">
                My Deals
              </Link>
              <Link href="/admin/safety" className="text-gray-600 hover:text-purple-900 font-medium transition-colors">
                Admin Dashboard
              </Link>
            </nav>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="border-purple-200 bg-gradient-to-br from-purple-50 to-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-purple-700 font-medium">Active Negotiations</div>
                  <div className="text-3xl font-bold text-purple-900">{activeDeals.length}</div>
                </div>
                <MessageSquare className="w-12 h-12 text-purple-300" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-green-200 bg-gradient-to-br from-green-50 to-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-green-700 font-medium">Completed Deals</div>
                  <div className="text-3xl font-bold text-green-900">{completedDeals.length}</div>
                </div>
                <CheckCircle className="w-12 h-12 text-green-300" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-orange-200 bg-gradient-to-br from-orange-50 to-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-orange-700 font-medium">Total Savings</div>
                  <div className="text-3xl font-bold text-orange-900">₹{totalSavings}</div>
                </div>
                <TrendingDown className="w-12 h-12 text-orange-300" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Active Deals */}
        <section className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Active Negotiations</h2>
          {activeDeals.length === 0 ? (
            <Card className="border-gray-200">
              <CardContent className="p-12 text-center">
                <MessageSquare className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No active negotiations</h3>
                <p className="text-gray-600 mb-4">Start browsing the marketplace to find great deals!</p>
                <Link href="/">
                  <Button className="bg-purple-600 hover:bg-purple-700">
                    Browse Marketplace
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {activeDeals.map((deal) => (
                <Card key={deal.id} className="border-purple-200 hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex gap-4">
                      <div className="w-20 h-20 bg-gradient-to-br from-purple-100 to-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                        <div className="text-4xl opacity-30">
                          {deal.category === 'Electronics' ? '📱' : deal.category === 'Books' ? '📚' : '🪑'}
                        </div>
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1">
                            <h3 className="text-lg font-semibold text-gray-900 mb-1">{deal.title}</h3>
                            <div className="flex items-center gap-3 text-sm text-gray-600">
                              <div className="flex items-center">
                                <MapPin className="w-4 h-4 mr-1 text-green-600" />
                                {deal.location}
                              </div>
                              <div>Seller: {deal.seller}</div>
                            </div>
                          </div>
                          <Badge
                            className={
                              deal.status === 'negotiating'
                                ? 'bg-blue-500'
                                : 'bg-orange-500'
                            }
                          >
                            {deal.status === 'negotiating' ? (
                              <>
                                <Clock className="w-3 h-3 mr-1" />
                                Negotiating
                              </>
                            ) : (
                              <>
                                <CheckCircle className="w-3 h-3 mr-1" />
                                Pending Confirmation
                              </>
                            )}
                          </Badge>
                        </div>

                        <div className="flex items-center gap-6 mb-4">
                          <div>
                            <div className="text-xs text-gray-500">Original Price</div>
                            <div className="text-lg font-semibold text-gray-400 line-through">
                              ₹{deal.original_price}
                            </div>
                          </div>
                          <div>
                            <div className="text-xs text-gray-500">Current Offer</div>
                            <div className="text-2xl font-bold text-purple-700">₹{deal.final_price}</div>
                          </div>
                          <div>
                            <div className="text-xs text-gray-500">Potential Savings</div>
                            <div className="text-lg font-semibold text-green-600">₹{deal.savings}</div>
                          </div>
                        </div>

                        <div className="flex gap-2">
                          <Link href={`/negotiate/${deal.product_id}`} className="flex-1">
                            <Button className="w-full bg-purple-600 hover:bg-purple-700">
                              <MessageSquare className="w-4 h-4 mr-2" />
                              Continue Negotiation
                            </Button>
                          </Link>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>

        {/* Completed Deals */}
        <section>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Completed Deals</h2>
          {completedDeals.length === 0 ? (
            <Card className="border-gray-200">
              <CardContent className="p-12 text-center">
                <CheckCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No completed deals yet</h3>
                <p className="text-gray-600">Your successful negotiations will appear here</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {completedDeals.map((deal) => (
                <Card key={deal.id} className="border-green-200 bg-gradient-to-r from-white to-green-50">
                  <CardContent className="p-6">
                    <div className="flex gap-4">
                      <div className="w-20 h-20 bg-gradient-to-br from-green-100 to-purple-100 rounded-lg flex items-center justify-center flex-shrink-0">
                        <div className="text-4xl opacity-30">
                          {deal.category === 'Electronics' ? '📱' : deal.category === 'Books' ? '📚' : '🪑'}
                        </div>
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1">
                            <h3 className="text-lg font-semibold text-gray-900 mb-1">{deal.title}</h3>
                            <div className="flex items-center gap-3 text-sm text-gray-600">
                              <div className="flex items-center">
                                <MapPin className="w-4 h-4 mr-1 text-green-600" />
                                {deal.location}
                              </div>
                              <div>Seller: {deal.seller}</div>
                              <div className="text-gray-400">
                                {deal.updated_at.toLocaleDateString()}
                              </div>
                            </div>
                          </div>
                          <Badge className="bg-green-500">
                            <CheckCircle className="w-3 h-3 mr-1" />
                            Completed
                          </Badge>
                        </div>

                        <div className="flex items-center gap-6">
                          <div>
                            <div className="text-xs text-gray-500">Original Price</div>
                            <div className="text-lg font-semibold text-gray-400 line-through">
                              ₹{deal.original_price}
                            </div>
                          </div>
                          <div>
                            <div className="text-xs text-gray-500">Final Price</div>
                            <div className="text-2xl font-bold text-green-700">₹{deal.final_price}</div>
                          </div>
                          <div>
                            <div className="text-xs text-gray-500">You Saved</div>
                            <div className="text-lg font-semibold text-green-600">₹{deal.savings}</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
