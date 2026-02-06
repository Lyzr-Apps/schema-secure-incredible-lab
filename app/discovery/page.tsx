'use client'

/**
 * Smart Discovery Tab - Natural language search with location-based alerts
 * Agent ID: 69858a2a36d36472c112ac25
 */

import { useState, useEffect } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { Search, MapPin, Bell, BellOff, Trash2, Loader2, Filter, MessageSquare, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { callAIAgent } from '@/lib/aiAgent'

// TypeScript interfaces from actual agent response
interface SearchResult {
  product_id: string
  title: string
  price: number
  condition: string
  location: string
  distance_km: number
  availability: string
}

interface DiscoveryResult {
  search_results: SearchResult[]
  alert_created: boolean
  alert_id: string | null
  search_criteria: {
    category: string
    max_price: number
    condition: string
    location_radius_km: number
  }
  total_results: number
  message_to_user: string
}

interface Alert {
  id: string
  query: string
  criteria: string
  created: Date
  active: boolean
  matches: number
}

export default function DiscoveryPage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const DISCOVERY_AGENT_ID = '69858a2a36d36472c112ac25'

  // State
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '')
  const [location, setLocation] = useState('Block C')
  const [useNearMe, setUseNearMe] = useState(false)
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState<SearchResult[]>([])
  const [discoveryMessage, setDiscoveryMessage] = useState('')
  const [totalResults, setTotalResults] = useState(0)
  const [alerts, setAlerts] = useState<Alert[]>([
    {
      id: '1',
      query: 'Study lamp under ₹400',
      criteria: 'max_price: ₹400, category: furniture',
      created: new Date('2024-01-15'),
      active: true,
      matches: 2,
    },
    {
      id: '2',
      query: 'Engineering textbooks',
      criteria: 'category: books, condition: good',
      created: new Date('2024-01-10'),
      active: true,
      matches: 5,
    },
  ])
  const [showAlerts, setShowAlerts] = useState(true)

  // Auto-search if query param present
  useEffect(() => {
    const query = searchParams.get('q')
    if (query && query.trim()) {
      setSearchQuery(query)
      handleSearch(query)
    }
  }, [])

  // Handle search
  const handleSearch = async (query?: string) => {
    const searchText = query || searchQuery
    if (!searchText.trim()) return

    setLoading(true)
    setResults([])

    try {
      // Build context-aware message
      const locationContext = useNearMe ? 'near me' : `near ${location}`
      const fullQuery = searchText.includes('near') ? searchText : `${searchText} ${locationContext}`

      // Call Smart Discovery Agent
      const result = await callAIAgent(fullQuery, DISCOVERY_AGENT_ID)

      if (result.success && result.response.status === 'success') {
        const discoveryData = result.response.result as DiscoveryResult

        setResults(discoveryData.search_results || [])
        setTotalResults(discoveryData.total_results)
        setDiscoveryMessage(discoveryData.message_to_user)

        // If alert was created
        if (discoveryData.alert_created && discoveryData.alert_id) {
          const newAlert: Alert = {
            id: discoveryData.alert_id,
            query: searchText,
            criteria: `max_price: ₹${discoveryData.search_criteria.max_price}, category: ${discoveryData.search_criteria.category}`,
            created: new Date(),
            active: true,
            matches: discoveryData.total_results,
          }
          setAlerts(prev => [newAlert, ...prev])
        }
      } else {
        setDiscoveryMessage(result.error || 'Search failed. Please try again.')
      }
    } catch (error) {
      setDiscoveryMessage('Network error. Please check your connection.')
    } finally {
      setLoading(false)
    }
  }

  const toggleAlert = (alertId: string) => {
    setAlerts(prev =>
      prev.map(alert =>
        alert.id === alertId ? { ...alert, active: !alert.active } : alert
      )
    )
  }

  const deleteAlert = (alertId: string) => {
    setAlerts(prev => prev.filter(alert => alert.id !== alertId))
  }

  const locations = ['Block A', 'Block B', 'Block C', 'Block D', 'Academic Block', 'Library']

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-purple-50">
      {/* Header */}
      <header className="bg-white border-b border-green-100 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-green-600 to-green-800 rounded-lg flex items-center justify-center">
                <Search className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-green-900">Smart Discovery</h1>
                <p className="text-xs text-green-600">AI-Powered Natural Language Search</p>
              </div>
            </div>
            <nav className="flex items-center space-x-6">
              <Link href="/" className="text-gray-600 hover:text-green-900 font-medium transition-colors">
                Home
              </Link>
              <Link href="/discovery" className="text-green-900 font-semibold border-b-2 border-green-600">
                Smart Discovery
              </Link>
              <Link href="/my-deals" className="text-gray-600 hover:text-green-900 font-medium transition-colors">
                My Deals
              </Link>
              <Link href="/admin/safety" className="text-gray-600 hover:text-green-900 font-medium transition-colors">
                Admin Dashboard
              </Link>
            </nav>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search Section */}
        <Card className="shadow-xl border-green-200 mb-8">
          <CardHeader>
            <CardTitle className="text-2xl text-green-900">What are you looking for?</CardTitle>
            <p className="text-sm text-gray-600">
              Describe what you need in plain English. Our AI understands context!
            </p>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={(e) => {
                e.preventDefault()
                handleSearch()
              }}
              className="space-y-4"
            >
              {/* Search Input */}
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <Input
                  placeholder="e.g., 'Casio scientific calculator under ₹500' or 'Engineering textbooks in good condition'"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-12 h-14 text-base border-green-200 focus:border-green-500"
                />
              </div>

              {/* Location Selector */}
              <div className="flex gap-3 items-center">
                <div className="flex-1">
                  <label className="text-sm font-medium text-gray-700 mb-2 block">
                    <MapPin className="w-4 h-4 inline mr-1" />
                    Location
                  </label>
                  <select
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    disabled={useNearMe}
                    className="w-full h-11 px-4 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 disabled:bg-gray-100 disabled:text-gray-500"
                  >
                    {locations.map(loc => (
                      <option key={loc} value={loc}>{loc}</option>
                    ))}
                  </select>
                </div>

                <div className="flex items-end">
                  <Button
                    type="button"
                    variant={useNearMe ? 'default' : 'outline'}
                    className={useNearMe ? 'bg-green-600 hover:bg-green-700 h-11' : 'h-11'}
                    onClick={() => setUseNearMe(!useNearMe)}
                  >
                    <MapPin className="w-4 h-4 mr-2" />
                    Near Me
                  </Button>
                </div>
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                size="lg"
                className="w-full bg-green-600 hover:bg-green-700 h-12"
                disabled={loading || !searchQuery.trim()}
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Searching...
                  </>
                ) : (
                  <>
                    <Search className="w-5 h-5 mr-2" />
                    Find for Me
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Results Message */}
        {discoveryMessage && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
            <p className="text-sm text-green-800">{discoveryMessage}</p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Results */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900">
                Search Results
                {totalResults > 0 && (
                  <span className="text-green-600 ml-2">({totalResults} found)</span>
                )}
              </h2>
              <Button variant="ghost" size="sm" className="text-gray-600">
                <Filter className="w-4 h-4 mr-2" />
                Filter
              </Button>
            </div>

            {loading && (
              <div className="text-center py-16">
                <Loader2 className="w-8 h-8 animate-spin text-green-600 mx-auto mb-4" />
                <p className="text-gray-600">AI is searching for the best matches...</p>
              </div>
            )}

            {!loading && results.length === 0 && searchQuery && (
              <Card className="border-gray-200 bg-gray-50">
                <CardContent className="p-12 text-center">
                  <div className="text-6xl mb-4 opacity-20">🔍</div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">No results found</h3>
                  <p className="text-gray-600 mb-4">
                    Try adjusting your search or location filters
                  </p>
                  <Button
                    variant="outline"
                    onClick={() => {
                      // Create alert logic
                      const newAlert: Alert = {
                        id: Date.now().toString(),
                        query: searchQuery,
                        criteria: `location: ${location}`,
                        created: new Date(),
                        active: true,
                        matches: 0,
                      }
                      setAlerts(prev => [newAlert, ...prev])
                    }}
                  >
                    <Bell className="w-4 h-4 mr-2" />
                    Create Alert for This Search
                  </Button>
                </CardContent>
              </Card>
            )}

            {!loading && results.length === 0 && !searchQuery && (
              <Card className="border-green-200 bg-gradient-to-br from-green-50 to-white">
                <CardContent className="p-12 text-center">
                  <div className="text-6xl mb-4">🎯</div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">Start Your Search</h3>
                  <p className="text-gray-600 mb-6">
                    Tell us what you're looking for in natural language.<br />
                    Our AI will understand and find the best matches!
                  </p>
                  <div className="grid grid-cols-1 gap-2 max-w-md mx-auto text-left">
                    <div className="text-sm text-gray-700 p-3 bg-white rounded-lg border border-green-100">
                      <span className="font-medium text-green-700">Try:</span> "Casio calculator under ₹500 near Block C"
                    </div>
                    <div className="text-sm text-gray-700 p-3 bg-white rounded-lg border border-green-100">
                      <span className="font-medium text-green-700">Try:</span> "Study lamp in good condition"
                    </div>
                    <div className="text-sm text-gray-700 p-3 bg-white rounded-lg border border-green-100">
                      <span className="font-medium text-green-700">Try:</span> "Programming books for beginners"
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            <div className="space-y-4">
              {results.map((product) => (
                <Card key={product.product_id} className="hover:shadow-lg transition-shadow border-green-100">
                  <CardContent className="p-6">
                    <div className="flex gap-4">
                      <div className="w-24 h-24 bg-gradient-to-br from-green-100 to-purple-100 rounded-lg flex items-center justify-center flex-shrink-0">
                        <div className="text-4xl opacity-30">📦</div>
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-4 mb-2">
                          <h3 className="text-lg font-semibold text-gray-900 line-clamp-1">
                            {product.title}
                          </h3>
                          <div className="text-2xl font-bold text-green-700 whitespace-nowrap">
                            ₹{product.price}
                          </div>
                        </div>

                        <div className="flex items-center gap-3 text-sm text-gray-600 mb-3">
                          <Badge variant="secondary" className="bg-green-100 text-green-800">
                            {product.condition}
                          </Badge>
                          <div className="flex items-center">
                            <MapPin className="w-4 h-4 mr-1 text-green-600" />
                            {product.location} ({product.distance_km}km)
                          </div>
                          <Badge
                            variant={product.availability === 'available' ? 'default' : 'secondary'}
                            className={product.availability === 'available' ? 'bg-green-500' : ''}
                          >
                            {product.availability}
                          </Badge>
                        </div>

                        <div className="flex gap-2">
                          <Link href={`/negotiate/${product.product_id}`} className="flex-1">
                            <Button className="w-full bg-green-600 hover:bg-green-700">
                              <MessageSquare className="w-4 h-4 mr-2" />
                              Start Negotiation
                            </Button>
                          </Link>
                          <Button variant="outline" className="border-green-500 text-green-700 hover:bg-green-50">
                            View Details
                            <ChevronRight className="w-4 h-4 ml-1" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Active Alerts Sidebar */}
          <div className="lg:col-span-1">
            <Card className="border-green-200 sticky top-24">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg text-green-900 flex items-center">
                    <Bell className="w-5 h-5 mr-2" />
                    Active Alerts
                  </CardTitle>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowAlerts(!showAlerts)}
                  >
                    {showAlerts ? 'Hide' : 'Show'}
                  </Button>
                </div>
                <p className="text-xs text-gray-600">
                  Get notified when new items match your criteria
                </p>
              </CardHeader>

              {showAlerts && (
                <CardContent>
                  {alerts.length === 0 ? (
                    <div className="text-center py-8">
                      <Bell className="w-8 h-8 text-gray-300 mx-auto mb-3" />
                      <p className="text-sm text-gray-600">No active alerts</p>
                      <p className="text-xs text-gray-500 mt-1">
                        Create alerts from search results
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {alerts.map((alert) => (
                        <div
                          key={alert.id}
                          className={`p-3 rounded-lg border ${
                            alert.active
                              ? 'bg-green-50 border-green-200'
                              : 'bg-gray-50 border-gray-200'
                          }`}
                        >
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex-1 min-w-0">
                              <div className="font-medium text-sm text-gray-900 line-clamp-1">
                                {alert.query}
                              </div>
                              <div className="text-xs text-gray-600 mt-1">
                                {alert.criteria}
                              </div>
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-6 w-6 p-0 ml-2"
                              onClick={() => toggleAlert(alert.id)}
                            >
                              {alert.active ? (
                                <Bell className="w-4 h-4 text-green-600" />
                              ) : (
                                <BellOff className="w-4 h-4 text-gray-400" />
                              )}
                            </Button>
                          </div>

                          <div className="flex items-center justify-between text-xs">
                            <div className="text-gray-500">
                              {alert.matches} matches
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-6 px-2 text-red-600 hover:text-red-700 hover:bg-red-50"
                              onClick={() => deleteAlert(alert.id)}
                            >
                              <Trash2 className="w-3 h-3 mr-1" />
                              Delete
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              )}
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
