import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import api from '../services/api'

const FieldMapping = () => {
  const [selectedPlatform, setSelectedPlatform] = useState('facebook')
  const [showAddModal, setShowAddModal] = useState(false)
  const [mappingForm, setMappingForm] = useState({
    platform_field: '',
    system_field: ''
  })
  const queryClient = useQueryClient()

  const { data, isLoading } = useQuery(
    ['field-mappings', selectedPlatform],
    () => api.get('/field-mapping', {
      params: { platform: selectedPlatform }
    })
  )

  const mappings = data?.data || []

  const saveMapping = useMutation(
    (data) => api.post('/field-mapping', {
      ...data,
      platform: selectedPlatform
    }),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['field-mappings', selectedPlatform])
        setShowAddModal(false)
        setMappingForm({ platform_field: '', system_field: '' })
      }
    }
  )

  const handleSubmit = (e) => {
    e.preventDefault()
    saveMapping.mutate(mappingForm)
  }

  const platforms = ['facebook', 'instagram', 'google_ads']
  const systemFields = ['name', 'email', 'phone', 'campaign_name', 'ad_set', 'keyword', 'source']

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-white">Field Mapping</h1>
          <p className="text-sm text-slate-400 mt-1">Map platform fields to system fields</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 shadow-lg shadow-emerald-500/40 transition-colors"
        >
          Add Mapping
        </button>
      </div>

      {/* Platform Selector */}
      <div className="bg-white/5 backdrop-blur-xl rounded-xl shadow-sm border border-white/10 p-4">
        <label className="block text-sm font-medium text-slate-200 mb-2">
          Select Platform
        </label>
        <div className="flex space-x-2">
          {platforms.map((platform) => (
            <button
              key={platform}
              onClick={() => setSelectedPlatform(platform)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                selectedPlatform === platform
                  ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/40'
                  : 'bg-white/5 text-slate-300 hover:bg-white/10 border border-white/10'
              }`}
            >
              {platform.charAt(0).toUpperCase() + platform.slice(1).replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Mappings Table */}
      <div className="bg-white/5 backdrop-blur-xl rounded-xl shadow-sm border border-white/10 overflow-hidden">
        <table className="min-w-full divide-y divide-white/10">
          <thead className="bg-white/5">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                Platform Field
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                System Field
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                Status
              </th>
            </tr>
          </thead>
          <tbody className="bg-white/5 divide-y divide-white/10">
            {isLoading ? (
              <tr>
                <td colSpan="3" className="px-6 py-8 text-center">
                  <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-400"></div>
                  <p className="mt-2 text-sm text-slate-400">Loading mappings...</p>
                </td>
              </tr>
            ) : mappings.length === 0 ? (
              <tr>
                <td colSpan="3" className="px-6 py-8 text-center text-slate-400">
                  No mappings found. Add your first mapping above.
                </td>
              </tr>
            ) : (
              mappings.map((mapping) => (
                <tr key={mapping.id} className="hover:bg-white/5 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">
                    {mapping.platform_field}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">
                    {mapping.system_field}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full border ${
                      mapping.is_active
                        ? 'bg-green-500/20 text-green-300 border-green-400/30'
                        : 'bg-slate-500/20 text-slate-400 border-slate-400/30'
                    }`}>
                      {mapping.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Add Mapping Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-xl p-6 max-w-md w-full mx-4 shadow-2xl">
            <h2 className="text-xl font-bold text-white mb-4">Add Field Mapping</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-200 mb-1">
                  Platform Field
                </label>
                <input
                  type="text"
                  value={mappingForm.platform_field}
                  onChange={(e) =>
                    setMappingForm({ ...mappingForm, platform_field: e.target.value })
                  }
                  placeholder="e.g., full_name, email_address"
                  className="w-full px-3 py-2 border border-slate-600/60 bg-slate-900/70 rounded-lg text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/60 focus:border-emerald-400"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-200 mb-1">
                  System Field
                </label>
                <select
                  value={mappingForm.system_field}
                  onChange={(e) =>
                    setMappingForm({ ...mappingForm, system_field: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-600/60 bg-slate-900/70 rounded-lg text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/60 focus:border-emerald-400"
                  required
                >
                  <option value="">Select system field</option>
                  {systemFields.map((field) => (
                    <option key={field} value={field}>
                      {field.replace('_', ' ')}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex space-x-2">
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 shadow-lg shadow-emerald-500/40 transition-colors"
                >
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowAddModal(false)
                    setMappingForm({ platform_field: '', system_field: '' })
                  }}
                  className="flex-1 px-4 py-2 border border-white/20 rounded-lg hover:bg-white/5 text-white transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default FieldMapping
