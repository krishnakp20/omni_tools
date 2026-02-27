import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import api from '../services/api'
import {
  KeyIcon,
  InformationCircleIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline'

const MASKED_PLACEHOLDER = '••••••••'

const OAuthSettings = () => {
  const queryClient = useQueryClient()
  const [formData, setFormData] = useState({
    facebook_app_id: '',
    facebook_app_secret: '',
    instagram_app_id: '',
    instagram_app_secret: '',
    google_client_id: '',
    google_client_secret: '',
    google_developer_token: ''
  })
  const [showSecrets, setShowSecrets] = useState({})
  const [saveStatus, setSaveStatus] = useState(null)

  // Fetch current credentials
  const { data: credentials, isLoading } = useQuery(
    'oauth-credentials',
    () => api.get('/integrations/oauth-credentials'),
    {
      onSuccess: (data) => {
        const creds = data.data
        const secretOrPlaceholder = (v) => (v === '***' || (v && v.trim() === '***') ? MASKED_PLACEHOLDER : (v || ''))
        setFormData({
          facebook_app_id: creds.facebook_app_id || '',
          facebook_app_secret: secretOrPlaceholder(creds.facebook_app_secret),
          instagram_app_id: creds.instagram_app_id || '',
          instagram_app_secret: secretOrPlaceholder(creds.instagram_app_secret),
          google_client_id: creds.google_client_id || '',
          google_client_secret: secretOrPlaceholder(creds.google_client_secret),
          google_developer_token: secretOrPlaceholder(creds.google_developer_token)
        })
      }
    }
  )

  // Update credentials mutation
  const updateMutation = useMutation(
    (data) => api.put('/integrations/oauth-credentials', data),
    {
      onSuccess: () => {
        setSaveStatus('success')
        queryClient.invalidateQueries('oauth-credentials')
        setTimeout(() => setSaveStatus(null), 3000)
      },
      onError: () => {
        setSaveStatus('error')
        setTimeout(() => setSaveStatus(null), 3000)
      }
    }
  )

  const handleSubmit = (e) => {
    e.preventDefault()
    // Only send non-empty values; treat masked placeholder as "keep existing" (omit from payload)
    const dataToSend = {}
    Object.keys(formData).forEach(key => {
      const v = formData[key]
      if (v && v.trim() && v.trim() !== MASKED_PLACEHOLDER) {
        dataToSend[key] = v.trim()
      }
    })
    updateMutation.mutate(dataToSend)
  }

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const toggleSecret = (field) => {
    setShowSecrets(prev => ({ ...prev, [field]: !prev[field] }))
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-400"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">OAuth Credentials</h1>
        <p className="text-sm text-slate-400 mt-1">
          Configure your platform-specific OAuth credentials. Leave empty to use global settings.
        </p>
      </div>

      {/* Info Alert */}
      <div className="bg-blue-500/10 border border-blue-400/30 rounded-xl p-4">
        <div className="flex items-start">
          <InformationCircleIcon className="w-5 h-5 text-blue-400 mt-0.5 mr-3 flex-shrink-0" />
          <div className="text-sm text-blue-300">
            <p className="font-medium mb-1">How it works:</p>
            <ul className="list-disc list-inside space-y-1">
              <li>Each client can configure their own OAuth credentials</li>
              <li>If not configured, the system uses global settings from .env file</li>
              <li>Credentials are stored securely and used for OAuth flows</li>
              <li>You can update credentials at any time</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Save Status */}
      {saveStatus === 'success' && (
        <div className="bg-green-500/10 border border-green-400/30 rounded-xl p-4 flex items-center">
          <CheckCircleIcon className="w-5 h-5 text-green-400 mr-3" />
          <span className="text-sm text-green-300 font-medium">Credentials saved successfully!</span>
        </div>
      )}

      {saveStatus === 'error' && (
        <div className="bg-red-500/10 border border-red-400/30 rounded-xl p-4 flex items-center">
          <ExclamationTriangleIcon className="w-5 h-5 text-red-400 mr-3" />
          <span className="text-sm text-red-300 font-medium">Failed to save credentials. Please try again.</span>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="bg-white/5 backdrop-blur-xl rounded-xl shadow-sm border border-white/10 p-6 space-y-6">
        {/* Facebook Credentials */}
        <div className="border-b border-white/10 pb-6">
          <div className="flex items-center mb-4">
            <span className="text-2xl mr-2">📘</span>
            <h2 className="text-lg font-semibold text-white">Facebook</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-200 mb-1">
                Facebook App ID
              </label>
              <input
                type="text"
                value={formData.facebook_app_id}
                onChange={(e) => handleChange('facebook_app_id', e.target.value)}
                placeholder="Enter your Facebook App ID"
                className="w-full px-3 py-2 border border-slate-600/60 bg-slate-900/70 rounded-lg text-slate-100 placeholder-slate-400 focus:ring-2 focus:ring-emerald-500/60 focus:border-emerald-400"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-200 mb-1">
                Facebook App Secret
              </label>
              <div className="relative">
                <input
                  type={showSecrets.facebook_secret ? 'text' : 'password'}
                  value={formData.facebook_app_secret}
                  onChange={(e) => handleChange('facebook_app_secret', e.target.value)}
                  placeholder="Enter your Facebook App Secret"
                  className="w-full px-3 py-2 border border-slate-600/60 bg-slate-900/70 rounded-lg text-slate-100 placeholder-slate-400 focus:ring-2 focus:ring-emerald-500/60 focus:border-emerald-400 pr-10"
                />
                <button
                  type="button"
                  onClick={() => toggleSecret('facebook_secret')}
                  className="absolute right-2 top-2 text-slate-400 hover:text-slate-200"
                >
                  {showSecrets.facebook_secret ? '👁️' : '👁️‍🗨️'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Instagram Credentials */}
        <div className="border-b border-white/10 pb-6">
          <div className="flex items-center mb-4">
            <span className="text-2xl mr-2">📷</span>
            <h2 className="text-lg font-semibold text-white">Instagram</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-200 mb-1">
                Instagram App ID
              </label>
              <input
                type="text"
                value={formData.instagram_app_id}
                onChange={(e) => handleChange('instagram_app_id', e.target.value)}
                placeholder="Enter your Instagram App ID"
                className="w-full px-3 py-2 border border-slate-600/60 bg-slate-900/70 rounded-lg text-slate-100 placeholder-slate-400 focus:ring-2 focus:ring-emerald-500/60 focus:border-emerald-400"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-200 mb-1">
                Instagram App Secret
              </label>
              <div className="relative">
                <input
                  type={showSecrets.instagram_secret ? 'text' : 'password'}
                  value={formData.instagram_app_secret}
                  onChange={(e) => handleChange('instagram_app_secret', e.target.value)}
                  placeholder="Enter your Instagram App Secret"
                  className="w-full px-3 py-2 border border-slate-600/60 bg-slate-900/70 rounded-lg text-slate-100 placeholder-slate-400 focus:ring-2 focus:ring-emerald-500/60 focus:border-emerald-400 pr-10"
                />
                <button
                  type="button"
                  onClick={() => toggleSecret('instagram_secret')}
                  className="absolute right-2 top-2 text-slate-400 hover:text-slate-200"
                >
                  {showSecrets.instagram_secret ? '👁️' : '👁️‍🗨️'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Google Ads Credentials */}
        <div className="pb-6">
          <div className="flex items-center mb-4">
            <span className="text-2xl mr-2">🔍</span>
            <h2 className="text-lg font-semibold text-white">Google Ads</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-200 mb-1">
                Google Client ID
              </label>
              <input
                type="text"
                value={formData.google_client_id}
                onChange={(e) => handleChange('google_client_id', e.target.value)}
                placeholder="Enter your Google Client ID"
                className="w-full px-3 py-2 border border-slate-600/60 bg-slate-900/70 rounded-lg text-slate-100 placeholder-slate-400 focus:ring-2 focus:ring-emerald-500/60 focus:border-emerald-400"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-200 mb-1">
                Google Client Secret
              </label>
              <div className="relative">
                <input
                  type={showSecrets.google_secret ? 'text' : 'password'}
                  value={formData.google_client_secret}
                  onChange={(e) => handleChange('google_client_secret', e.target.value)}
                  placeholder="Enter your Google Client Secret"
                  className="w-full px-3 py-2 border border-slate-600/60 bg-slate-900/70 rounded-lg text-slate-100 placeholder-slate-400 focus:ring-2 focus:ring-emerald-500/60 focus:border-emerald-400 pr-10"
                />
                <button
                  type="button"
                  onClick={() => toggleSecret('google_secret')}
                  className="absolute right-2 top-2 text-slate-400 hover:text-slate-200"
                >
                  {showSecrets.google_secret ? '👁️' : '👁️‍🗨️'}
                </button>
              </div>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-200 mb-1">
                Google Developer Token
              </label>
              <div className="relative">
                <input
                  type={showSecrets.google_token ? 'text' : 'password'}
                  value={formData.google_developer_token}
                  onChange={(e) => handleChange('google_developer_token', e.target.value)}
                  placeholder="Enter your Google Developer Token"
                  className="w-full px-3 py-2 border border-slate-600/60 bg-slate-900/70 rounded-lg text-slate-100 placeholder-slate-400 focus:ring-2 focus:ring-emerald-500/60 focus:border-emerald-400 pr-10"
                />
                <button
                  type="button"
                  onClick={() => toggleSecret('google_token')}
                  className="absolute right-2 top-2 text-slate-400 hover:text-slate-200"
                >
                  {showSecrets.google_token ? '👁️' : '👁️‍🗨️'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end space-x-3 pt-4 border-t border-white/10">
          <button
            type="button"
            onClick={() => {
              setFormData({
                facebook_app_id: '',
                facebook_app_secret: '',
                instagram_app_id: '',
                instagram_app_secret: '',
                google_client_id: '',
                google_client_secret: '',
                google_developer_token: ''
              })
            }}
            className="px-4 py-2 border border-white/20 rounded-lg text-slate-300 hover:bg-white/5 transition-colors"
          >
            Clear All
          </button>
          <button
            type="submit"
            disabled={updateMutation.isLoading}
            className="px-6 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center shadow-lg shadow-emerald-500/40"
          >
            <KeyIcon className="w-4 h-4 mr-2" />
            {updateMutation.isLoading ? 'Saving...' : 'Save Credentials'}
          </button>
        </div>
      </form>

      {/* Help Links */}
      <div className="bg-white/5 backdrop-blur-xl rounded-xl border border-white/10 p-4">
        <h3 className="text-sm font-semibold text-white mb-2">Need help setting up OAuth?</h3>
        <ul className="text-sm text-slate-300 space-y-1">
          <li>• <Link to="/help/facebook-setup" className="text-emerald-400 hover:text-emerald-300 hover:underline">Facebook Setup Guide</Link></li>
          <li>• <a href="https://developers.facebook.com/docs/facebook-login" target="_blank" className="text-emerald-400 hover:text-emerald-300 hover:underline" rel="noopener noreferrer">Facebook Login Documentation</a></li>
          <li>• <a href="https://developers.google.com/google-ads/api/docs/oauth/overview" target="_blank" className="text-emerald-400 hover:text-emerald-300 hover:underline" rel="noopener noreferrer">Google Ads OAuth Guide</a></li>
        </ul>
      </div>
    </div>
  )
}

export default OAuthSettings
