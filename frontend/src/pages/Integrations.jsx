import React, { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import { useSearchParams } from 'react-router-dom'
import api from '../services/api'

const Integrations = () => {
  const [showConnectModal, setShowConnectModal] = useState(false)
  const [selectedPlatform, setSelectedPlatform] = useState('')
  const [connecting, setConnecting] = useState(false)
  const queryClient = useQueryClient()
  const [searchParams, setSearchParams] = useSearchParams()

  const { data, isLoading } = useQuery('integrations', () =>
    api.get('/integrations')
  )

  const integrations = data?.data || []

  // Handle URL parameters for OAuth callback redirects
  useEffect(() => {
    const success = searchParams.get('success')
    const error = searchParams.get('error')
    
    if (success === 'true') {
      queryClient.invalidateQueries('integrations')
      alert('Integration connected successfully!')
      setSearchParams({}) // Clear params
    } else if (error) {
      alert(`Failed to connect: ${decodeURIComponent(error)}`)
      setSearchParams({}) // Clear params
    }
  }, [searchParams, queryClient, setSearchParams])

  // Listen for OAuth callback messages
  useEffect(() => {
    const handleMessage = (event) => {
      // Verify origin for security
      if (event.origin !== window.location.origin) return

      if (event.data.type === 'OAUTH_SUCCESS') {
        setConnecting(false)
        setShowConnectModal(false)
        queryClient.invalidateQueries('integrations')
        alert(`${event.data.platform} connected successfully!`)
      } else if (event.data.type === 'OAUTH_ERROR') {
        setConnecting(false)
        alert(`Failed to connect ${event.data.platform}: ${event.data.error}`)
      }
    }

    window.addEventListener('message', handleMessage)
    return () => window.removeEventListener('message', handleMessage)
  }, [queryClient])

  const handleConnect = async (platform) => {
    try {
      setConnecting(true)
      
      // Map platform IDs to API endpoints
      const platformMap = {
        'facebook': 'facebook',
        'instagram': 'instagram',
        'google_ads': 'google'
      }
      
      const apiPlatform = platformMap[platform] || platform
      
      // Get OAuth URL from backend
      const response = await api.get(`/integrations/${apiPlatform}/oauth-url`)
      const { oauth_url, state } = response.data
      
      // Open popup window
      const width = 600
      const height = 700
      const left = window.screen.width / 2 - width / 2
      const top = window.screen.height / 2 - height / 2
      
      const popup = window.open(
        oauth_url,
        `${platform} OAuth`,
        `width=${width},height=${height},left=${left},top=${top},toolbar=no,menubar=no,scrollbars=yes,resizable=yes`
      )
      
      // Check if popup was blocked
      if (!popup || popup.closed || typeof popup.closed === 'undefined') {
        setConnecting(false)
        alert('Popup blocked. Please allow popups for this site and try again.')
        return
      }
      
      // Monitor popup (will be closed by callback page)
      const checkClosed = setInterval(() => {
        if (popup.closed) {
          clearInterval(checkClosed)
          setConnecting(false)
        }
      }, 500)
      
    } catch (error) {
      setConnecting(false)
      const errorMessage = error.response?.data?.detail || error.message || 'Failed to initiate OAuth flow'
      alert(`Error: ${errorMessage}`)
    }
  }

  const handleDisconnect = async (integrationId) => {
    if (window.confirm('Are you sure you want to disconnect this integration?')) {
      try {
        await api.delete(`/integrations/${integrationId}`)
        queryClient.invalidateQueries('integrations')
      } catch (error) {
        alert('Failed to disconnect integration')
      }
    }
  }

  const platforms = [
    { id: 'facebook', name: 'Facebook Ads', color: 'blue', icon: '📘' },
    { id: 'instagram', name: 'Instagram Ads', color: 'pink', icon: '📷' },
    { id: 'google_ads', name: 'Google Ads', color: 'green', icon: '🔍' }
  ]

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-white">Integrations</h1>
          <p className="text-sm text-slate-400 mt-1">Connect and manage your advertising platforms</p>
        </div>
        <button
          onClick={() => setShowConnectModal(true)}
          className="px-4 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 shadow-lg shadow-emerald-500/40 transition-colors"
        >
          Connect Integration
        </button>
      </div>

      {/* Connect Modal */}
      {showConnectModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-xl p-6 max-w-md w-full mx-4 shadow-2xl">
            <h2 className="text-xl font-bold text-white mb-4">Connect Integration</h2>
            <div className="space-y-3">
              {platforms.map((platform) => {
                const isConnected = integrations.some(
                  i => i.platform === platform.id && i.is_active
                )
                return (
                  <button
                    key={platform.id}
                    onClick={() => handleConnect(platform.id)}
                    disabled={isConnected || connecting}
                    className={`w-full px-4 py-3 border-2 rounded-lg text-left transition-colors ${
                      isConnected || connecting
                        ? 'border-white/10 bg-white/5 text-slate-500 cursor-not-allowed'
                        : 'border-white/20 bg-white/5 hover:border-emerald-400/50 hover:bg-emerald-500/10 text-white'
                    }`}
                  >
                    <div className="flex justify-between items-center">
                      <span className="font-medium">{platform.icon} {platform.name}</span>
                      {isConnected && (
                        <span className="text-sm text-emerald-400">Connected</span>
                      )}
                    </div>
                  </button>
                )
              })}
            </div>
            <button
              onClick={() => setShowConnectModal(false)}
              className="mt-4 w-full px-4 py-2 border border-white/20 rounded-lg hover:bg-white/5 text-white transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Integrations List */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {platforms.map((platform) => {
          const integration = integrations.find(
            i => i.platform === platform.id && i.is_active
          )
          return (
            <div key={platform.id} className="bg-white/5 backdrop-blur-xl rounded-xl shadow-sm border border-white/10 p-6 hover:bg-white/10 transition-colors">
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-lg font-semibold text-white">
                  {platform.icon} {platform.name}
                </h3>
                {integration ? (
                  <span className="px-2 py-1 text-xs font-medium rounded-full bg-green-500/20 text-green-300 border border-green-400/30">
                    Connected
                  </span>
                ) : (
                  <span className="px-2 py-1 text-xs font-medium rounded-full bg-slate-500/20 text-slate-400 border border-slate-400/30">
                    Not Connected
                  </span>
                )}
              </div>
              {integration && (
                <div className="mb-4 space-y-2 text-sm text-slate-300">
                  <p>Account: {integration.account_name || integration.account_id}</p>
                  {integration.last_sync_at && (
                    <p>
                      Last sync:{' '}
                      {new Date(integration.last_sync_at).toLocaleString()}
                    </p>
                  )}
                </div>
              )}
              <div className="flex space-x-2">
                {integration ? (
                  <>
                    <button
                      onClick={() => api.post('/leads/sync', null, {
                        params: { integration_id: integration.id }
                      })}
                      className="flex-1 px-4 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 text-sm shadow-lg shadow-emerald-500/40 transition-colors"
                    >
                      Sync Now
                    </button>
                    <button
                      onClick={() => handleDisconnect(integration.id)}
                      className="px-4 py-2 border border-red-500/30 text-red-400 rounded-lg hover:bg-red-500/10 text-sm transition-colors"
                    >
                      Disconnect
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => handleConnect(platform.id)}
                    disabled={connecting}
                    className={`w-full px-4 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 text-sm shadow-lg shadow-emerald-500/40 transition-colors ${
                      connecting ? 'opacity-50 cursor-not-allowed' : ''
                    }`}
                  >
                    {connecting ? 'Connecting...' : 'Connect'}
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default Integrations
