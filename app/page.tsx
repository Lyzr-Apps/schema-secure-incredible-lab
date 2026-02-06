'use client'

/**
 * UniDeal AI Layer - Main Marketplace & Home Page
 * Campus marketplace with AI-powered negotiation, smart discovery, and safety monitoring
 */

import { useState } from 'react'
import Link from 'next/link'
import { Search, MapPin, TrendingUp, Shield, MessageSquare, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'

// TypeScript Interfaces based on actual agent responses
interface Product {
  product_id: string
  title: string
  price: number
  condition: string
  location: string
  distance_km?: number
  availability: string
  seller_name?: string
  seller_trust_score?: number
  image?: string
  category?: string
}

export default function Home() {
  const [searchQuery, setSearchQuery] = useState('')

  // Mock marketplace data for homepage
  const featuredProducts: Product[] = [
    {
      product_id: '240512c001',
      title: 'Casio FX-82ES Plus Scientific Calculator',
      price: 450,
      condition: 'used',
      location: 'Block C hostel',
      distance_km: 0.1,
      availability: 'available',
      seller_name: 'Rahul K.',
      seller_trust_score: 4.8,
      category: 'Electronics',
    },
    {
      product_id: '240512c002',
      title: 'Introduction to Algorithms (Cormen)',
      price: 650,
      condition: 'good',
      location: 'Block A hostel',
      distance_km: 0.3,
      availability: 'available',
      seller_name: 'Priya S.',
      seller_trust_score: 4.9,
      category: 'Books',
    },
    {
      product_id: '240512c003',
      title: 'Wireless Mouse - Logitech',
      price: 280,
      condition: 'like new',
      location: 'Block D hostel',
      distance_km: 0.5,
      availability: 'available',
      seller_name: 'Amit P.',
      seller_trust_score: 4.7,
      category: 'Electronics',
    },
    {
      product_id: '240512c004',
      title: 'Study Table Lamp - LED',
      price: 350,
      condition: 'used',
      location: 'Block B hostel',
      distance_km: 0.2,
      availability: 'available',
      seller_name: 'Sneha M.',
      seller_trust_score: 4.6,
      category: 'Furniture',
    },
  ]

  const recentDeals = [
    { buyer: 'Arjun', item: 'Calculator', savings: 120 },
    { buyer: 'Kavya', item: 'Textbook', savings: 80 },
    { buyer: 'Rohan', item: 'Headphones', savings: 150 },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-green-50">
      {/* Header */}
      <header className="bg-white border-b border-purple-100 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-purple-800 rounded-lg flex items-center justify-center">
                <MessageSquare className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-purple-900">UniDeal</h1>
                <p className="text-xs text-purple-600">AI-Powered Campus Marketplace</p>
              </div>
            </div>
            <nav className="flex items-center space-x-6">
              <Link href="/" className="text-purple-900 font-semibold border-b-2 border-purple-600">
                Home
              </Link>
              <Link href="/discovery" className="text-gray-600 hover:text-purple-900 font-medium transition-colors">
                Smart Discovery
              </Link>
              <Link href="/my-deals" className="text-gray-600 hover:text-purple-900 font-medium transition-colors">
                My Deals
              </Link>
              <Link href="/admin/safety" className="text-gray-600 hover:text-purple-900 font-medium transition-colors">
                Admin Dashboard
              </Link>
            </nav>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-gradient-to-r from-purple-700 via-purple-600 to-green-500 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-4xl font-bold mb-4">
              Buy & Sell on Campus with AI Negotiation
            </h2>
            <p className="text-xl text-purple-100 mb-8 max-w-2xl mx-auto">
              Let our AI negotiate the best deals for you. Safe, smart, and campus-friendly.
            </p>
            <div className="flex justify-center gap-4">
              <Link href="/discovery">
                <Button size="lg" className="bg-white text-purple-700 hover:bg-purple-50 font-semibold">
                  <Search className="w-5 h-5 mr-2" />
                  Start Smart Search
                </Button>
              </Link>
              <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10">
                How It Works
              </Button>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6 text-center">
              <div className="text-3xl font-bold mb-2">₹12,450</div>
              <div className="text-purple-100">Total Savings This Month</div>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6 text-center">
              <div className="text-3xl font-bold mb-2">234</div>
              <div className="text-purple-100">Successful AI Negotiations</div>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6 text-center">
              <div className="text-3xl font-bold mb-2">98%</div>
              <div className="text-purple-100">Safety Score</div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Search */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-10">
        <Card className="shadow-xl border-purple-200">
          <CardContent className="p-6">
            <div className="flex gap-3">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <Input
                  placeholder="What are you looking for? (e.g., 'Casio calculator under ₹500 near Block C')"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 h-12 text-base border-purple-200 focus:border-purple-500"
                />
              </div>
              <Link href={`/discovery?q=${encodeURIComponent(searchQuery)}`}>
                <Button size="lg" className="bg-purple-600 hover:bg-purple-700 h-12 px-8">
                  Find for Me
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-2xl font-bold text-gray-900">Featured Listings</h3>
          <Button variant="ghost" className="text-purple-600 hover:text-purple-700">
            View All
            <ChevronRight className="w-4 h-4 ml-1" />
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredProducts.map((product) => (
            <Card key={product.product_id} className="hover:shadow-lg transition-shadow border-purple-100 overflow-hidden">
              <div className="h-40 bg-gradient-to-br from-purple-100 to-green-100 flex items-center justify-center">
                <div className="text-6xl opacity-20">{product.category === 'Electronics' ? '📱' : product.category === 'Books' ? '📚' : '🪑'}</div>
              </div>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <CardTitle className="text-base font-semibold text-gray-900 line-clamp-2">
                    {product.title}
                  </CardTitle>
                </div>
                <div className="flex items-center justify-between">
                  <div className="text-2xl font-bold text-purple-700">₹{product.price}</div>
                  <Badge variant="secondary" className="bg-green-100 text-green-800 hover:bg-green-100">
                    {product.condition}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="flex items-center text-sm text-gray-600 mb-3">
                  <MapPin className="w-4 h-4 mr-1 text-green-600" />
                  {product.location} ({product.distance_km}km)
                </div>
                <div className="flex items-center justify-between text-xs text-gray-500 mb-4">
                  <div>Seller: {product.seller_name}</div>
                  <div className="flex items-center">
                    <span className="text-yellow-600 mr-1">★</span>
                    {product.seller_trust_score}
                  </div>
                </div>
                <Link href={`/negotiate/${product.product_id}`}>
                  <Button className="w-full bg-purple-600 hover:bg-purple-700">
                    <MessageSquare className="w-4 h-4 mr-2" />
                    Start AI Negotiation
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="bg-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h3 className="text-3xl font-bold text-gray-900 mb-4">How UniDeal Works</h3>
            <p className="text-lg text-gray-600">Three AI-powered features that make campus trading safe and smart</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card className="border-purple-200 hover:border-purple-400 transition-colors">
              <CardHeader>
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                  <MessageSquare className="w-6 h-6 text-purple-700" />
                </div>
                <CardTitle className="text-xl text-purple-900">AI Negotiation Agent</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">
                  Our AI handles price negotiations autonomously, getting you the best deal while you focus on your studies.
                  Average savings: ₹150 per transaction.
                </p>
              </CardContent>
            </Card>

            <Card className="border-green-200 hover:border-green-400 transition-colors">
              <CardHeader>
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                  <Search className="w-6 h-6 text-green-700" />
                </div>
                <CardTitle className="text-xl text-green-900">Smart Discovery</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">
                  Natural language search that understands what you need. Set alerts and get notified when items match your criteria.
                </p>
              </CardContent>
            </Card>

            <Card className="border-orange-200 hover:border-orange-400 transition-colors">
              <CardHeader>
                <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mb-4">
                  <Shield className="w-6 h-6 text-orange-700" />
                </div>
                <CardTitle className="text-xl text-orange-900">Safety Sentinel</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">
                  Real-time chat monitoring detects scams and unsafe meetups. Campus security integration keeps everyone safe.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Recent Success Stories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-8">
          <h3 className="text-2xl font-bold text-gray-900 mb-2">Recent AI Negotiations</h3>
          <p className="text-gray-600">See how our AI is helping students save money</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {recentDeals.map((deal, idx) => (
            <Card key={idx} className="border-purple-100 bg-gradient-to-br from-white to-purple-50">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="font-semibold text-gray-900">{deal.buyer}</div>
                  <Badge className="bg-green-500 hover:bg-green-600">
                    <TrendingUp className="w-3 h-3 mr-1" />
                    Saved ₹{deal.savings}
                  </Badge>
                </div>
                <p className="text-gray-600 text-sm">
                  Bought <span className="font-medium text-purple-700">{deal.item}</span> through AI negotiation
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-8 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="mb-2 text-white font-semibold">UniDeal AI Layer</p>
          <p className="text-sm">Campus marketplace powered by AI negotiation, smart discovery, and safety monitoring</p>
          <div className="mt-4 text-xs">
            <span className="text-purple-400">Agent IDs Active:</span> Negotiation • Discovery • Safety Sentinel
          </div>
        </div>
      </footer>
    </div>
  )
}
