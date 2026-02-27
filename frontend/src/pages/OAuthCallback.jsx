import React, { useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import api from '../services/api'
import logo from '../assets/dialdesk-logo.png'

const OAuthCallback = () => {
  const [searchParams] = useSearchParams()
  const code = searchParams.get('code')
  const state = searchParams.get('state')
  const error = searchParams.get('error')
  const errorDescription = searchParams.get('error_description')

  useEffect(() => {
    const handleCallback = async () => {
      // Get platform from URL path
      const path = window.location.pathname
      let platform = 'facebook'
      let apiPlatform = 'facebook'
      if (path.includes('instagram')) {
        platform = 'instagram'
        apiPlatform = 'instagram'
      } else if (path.includes('google')) {
        platform = 'google_ads'
        apiPlatform = 'google'
      }

      // If opened directly (not in popup), redirect to integrations page
      if (!window.opener) {
        if (code) {
          // Try to complete OAuth anyway
          try {
            await api.post(`/integrations/${apiPlatform}/callback`, null, {
              params: { code, state }
            })
            window.location.href = '/integrations?success=true'
          } catch (err) {
            window.location.href = `/integrations?error=${encodeURIComponent(err.response?.data?.detail || 'OAuth failed')}`
          }
        } else {
          window.location.href = '/integrations'
        }
        return
      }

      if (error) {
        // Send error to parent window
        window.opener.postMessage({
          type: 'OAUTH_ERROR',
          platform,
          error: errorDescription || error
        }, window.location.origin)
        window.close()
        return
      }

      if (!code) {
        window.opener.postMessage({
          type: 'OAUTH_ERROR',
          platform,
          error: 'No authorization code received'
        }, window.location.origin)
        window.close()
        return
      }

      try {
        // Call backend to exchange code for token
        // Note: This endpoint doesn't require auth - it uses the state token to identify the user
        const response = await api.post(`/integrations/${apiPlatform}/callback`, null, {
          params: { code, state }
        })

        // Send success to parent window
        if (window.opener) {
          window.opener.postMessage({
            type: 'OAUTH_SUCCESS',
            platform,
            integration: response.data
          }, window.location.origin)
          window.close()
        } else {
          // Fallback: redirect if no opener
          window.location.href = '/integrations?success=true'
        }
      } catch (err) {
        console.error('OAuth callback error:', err)
        const errorMessage = err.response?.data?.detail || err.message || 'Failed to complete OAuth flow'
        if (window.opener) {
          window.opener.postMessage({
            type: 'OAUTH_ERROR',
            platform,
            error: errorMessage
          }, window.location.origin)
          window.close()
        } else {
          // Fallback: redirect with error
          window.location.href = `/integrations?error=${encodeURIComponent(errorMessage)}`
        }
      }
    }

    handleCallback()
  }, [code, state, error, errorDescription, searchParams])

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 flex items-center justify-center px-4 py-8">
      <div className="max-w-md w-full text-center">
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl p-8">
          <div className="flex items-center justify-center mb-6">
            <div className="h-24 w-24 rounded-xl bg-white p-2 shadow-xl">
              <img src={logo} alt="DialDesk" className="h-full w-full object-contain" />
            </div>
          </div>
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-400 mx-auto mb-4"></div>
          <p className="text-slate-200 text-sm font-medium">Completing connection...</p>
          <p className="text-slate-400 text-xs mt-2">Please wait while we connect your account</p>
        </div>
      </div>
    </div>
  )
}

export default OAuthCallback
