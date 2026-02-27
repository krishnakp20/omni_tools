import React, { useMemo } from 'react'
import { useQuery } from 'react-query'
import api from '../services/api'
import { Link } from 'react-router-dom'
import {
  UserGroupIcon,
  LinkIcon,
  ChartBarIcon,
  ArrowTrendingUpIcon,
  CalendarIcon,
  EnvelopeIcon,
  PhoneIcon,
  CheckCircleIcon,
  ClockIcon,
  XCircleIcon,
  SparklesIcon,
  ArrowPathIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline'

const Dashboard = () => {
  // Fetch all leads for detailed analytics
  const { data: allLeadsData, isLoading: isLoadingAll } = useQuery('allLeads', () =>
    api.get('/leads?page_size=1000')
  )

  const { data: leadsData, isLoading } = useQuery('recentLeads', () =>
    api.get('/leads?page_size=5')
  )

  const { data: integrationsData } = useQuery('integrations', () =>
    api.get('/integrations')
  )

  const leads = leadsData?.data?.leads || []
  const allLeads = allLeadsData?.data?.leads || []
  const integrations = integrationsData?.data || []
  const totalLeads = allLeadsData?.data?.total || leadsData?.data?.total || 0
  const activeIntegrations = integrations.filter(i => i.is_active).length
  const platformsCount = new Set(integrations.map(i => i.platform)).size

  // Calculate detailed statistics
  const stats = useMemo(() => {
    const now = new Date()
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    
    // Lead status breakdown
    const statusCounts = {
      new: allLeads.filter(l => l.status === 'new').length,
      contacted: allLeads.filter(l => l.status === 'contacted').length,
      qualified: allLeads.filter(l => l.status === 'qualified').length,
      converted: allLeads.filter(l => l.status === 'converted').length,
      lost: allLeads.filter(l => l.status === 'lost').length
    }

    // Platform distribution
    const platformCounts = {
      facebook: allLeads.filter(l => l.platform === 'facebook').length,
      instagram: allLeads.filter(l => l.platform === 'instagram').length,
      google_ads: allLeads.filter(l => l.platform === 'google_ads').length
    }

    // Leads today
    const leadsToday = allLeads.filter(l => {
      const leadDate = new Date(l.lead_created_time)
      return leadDate >= today
    }).length

    // Leads this week
    const weekAgo = new Date(today)
    weekAgo.setDate(weekAgo.getDate() - 7)
    const leadsThisWeek = allLeads.filter(l => {
      const leadDate = new Date(l.lead_created_time)
      return leadDate >= weekAgo
    }).length

    // Conversion rate
    const conversionRate = totalLeads > 0 
      ? ((statusCounts.converted / totalLeads) * 100).toFixed(1)
      : '0.0'

    return {
      statusCounts,
      platformCounts,
      leadsToday,
      leadsThisWeek,
      conversionRate
    }
  }, [allLeads, totalLeads])

  // Get platform icon and color
  const getPlatformBadge = (platform) => {
    const config = {
      facebook: { color: 'bg-blue-500/20 text-blue-300 border-blue-400/30', icon: '📘' },
      instagram: { color: 'bg-pink-500/20 text-pink-300 border-pink-400/30', icon: '📷' },
      google_ads: { color: 'bg-green-500/20 text-green-300 border-green-400/30', icon: '🔍' }
    }
    return config[platform] || { color: 'bg-slate-500/20 text-slate-300 border-slate-400/30', icon: '🔗' }
  }

  const statCards = [
    {
      title: 'Total Leads',
      value: totalLeads,
      subtitle: `${stats.leadsToday} today`,
      icon: UserGroupIcon,
      gradient: 'from-blue-500 to-blue-600',
      bgColor: 'bg-blue-500/10',
      textColor: 'text-blue-400'
    },
    {
      title: 'Conversion Rate',
      value: `${stats.conversionRate}%`,
      subtitle: `${stats.statusCounts.converted} converted`,
      icon: ChartBarIcon,
      gradient: 'from-green-500 to-green-600',
      bgColor: 'bg-green-500/10',
      textColor: 'text-green-400'
    },
    {
      title: 'Active Integrations',
      value: activeIntegrations,
      subtitle: `${platformsCount} platforms`,
      icon: LinkIcon,
      gradient: 'from-purple-500 to-purple-600',
      bgColor: 'bg-purple-500/10',
      textColor: 'text-purple-400'
    },
    {
      title: 'This Week',
      value: stats.leadsThisWeek,
      subtitle: 'New leads',
      icon: ArrowTrendingUpIcon,
      gradient: 'from-orange-500 to-orange-600',
      bgColor: 'bg-orange-500/10',
      textColor: 'text-orange-400'
    }
  ]

  const statusConfig = {
    new: { color: 'bg-blue-500/20 text-blue-300 border-blue-400/30', icon: ClockIcon },
    contacted: { color: 'bg-yellow-500/20 text-yellow-300 border-yellow-400/30', icon: EnvelopeIcon },
    qualified: { color: 'bg-purple-500/20 text-purple-300 border-purple-400/30', icon: SparklesIcon },
    converted: { color: 'bg-green-500/20 text-green-300 border-green-400/30', icon: CheckCircleIcon },
    lost: { color: 'bg-red-500/20 text-red-300 border-red-400/30', icon: XCircleIcon }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Dashboard</h1>
          <p className="text-sm text-slate-400 mt-1">Welcome back! Here's what's happening.</p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat, index) => (
          <div
            key={index}
            className="bg-white/5 backdrop-blur-xl rounded-xl shadow-sm border border-white/10 p-5 hover:bg-white/10 transition-all"
          >
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-slate-300 mb-1">{stat.title}</p>
                <p className="text-3xl font-bold text-white mb-1">{stat.value}</p>
                {stat.subtitle && (
                  <p className="text-xs text-slate-400">{stat.subtitle}</p>
                )}
              </div>
              <div className={`${stat.bgColor} p-3 rounded-lg border border-white/10`}>
                <stat.icon className={`w-6 h-6 ${stat.textColor}`} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Lead Status & Platform Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Lead Status Breakdown */}
        <div className="bg-white/5 backdrop-blur-xl rounded-xl shadow-sm border border-white/10 p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white">Lead Status</h3>
            <Link
              to="/leads"
              className="text-xs text-emerald-400 hover:text-emerald-300 font-medium"
            >
              View all →
            </Link>
          </div>
          <div className="space-y-3">
            {Object.entries(stats.statusCounts).map(([status, count]) => {
              const config = statusConfig[status]
              const percentage = totalLeads > 0 ? ((count / totalLeads) * 100).toFixed(1) : 0
              const StatusIcon = config.icon
              return (
                <div key={status} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <StatusIcon className={`w-4 h-4 ${config.color.split(' ')[1]}`} />
                      <span className="text-sm font-medium text-slate-300 capitalize">{status}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm font-semibold text-white">{count}</span>
                      <span className="text-xs text-slate-400">({percentage}%)</span>
                    </div>
                  </div>
                  <div className="w-full bg-slate-700/50 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${config.color.split(' ')[0]}`}
                      style={{ width: `${percentage}%` }}
                    ></div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Platform Distribution */}
        <div className="bg-white/5 backdrop-blur-xl rounded-xl shadow-sm border border-white/10 p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white">Platform Distribution</h3>
            <Link
              to="/integrations"
              className="text-xs text-emerald-400 hover:text-emerald-300 font-medium"
            >
              Manage →
            </Link>
          </div>
          <div className="space-y-3">
            {Object.entries(stats.platformCounts).map(([platform, count]) => {
              const platformBadge = getPlatformBadge(platform)
              const percentage = totalLeads > 0 ? ((count / totalLeads) * 100).toFixed(1) : 0
              return (
                <div key={platform} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <span className="text-lg">{platformBadge.icon}</span>
                      <span className="text-sm font-medium text-slate-300 capitalize">
                        {platform.replace('_', ' ')}
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm font-semibold text-white">{count}</span>
                      <span className="text-xs text-slate-400">({percentage}%)</span>
                    </div>
                  </div>
                  <div className="w-full bg-slate-700/50 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${platformBadge.color.split(' ')[0]}`}
                      style={{ width: `${percentage}%` }}
                    ></div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Integration Status */}
      {integrations.length > 0 && (
        <div className="bg-white/5 backdrop-blur-xl rounded-xl shadow-sm border border-white/10 p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white">Integration Status</h3>
            <Link
              to="/integrations"
              className="text-xs text-emerald-400 hover:text-emerald-300 font-medium"
            >
              Manage →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {integrations.map((integration) => {
              const platformBadge = getPlatformBadge(integration.platform)
              const lastSync = integration.last_sync_at
                ? new Date(integration.last_sync_at)
                : null
              const syncAgo = lastSync
                ? Math.floor((Date.now() - lastSync.getTime()) / (1000 * 60))
                : null
              
              return (
                <div
                  key={integration.id}
                  className={`p-4 rounded-lg border-2 ${
                    integration.is_active
                      ? 'border-green-500/30 bg-green-500/10'
                      : 'border-slate-500/30 bg-slate-500/10'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <span className="text-lg">{platformBadge.icon}</span>
                      <span className="text-sm font-semibold text-white capitalize">
                        {integration.platform.replace('_', ' ')}
                      </span>
                    </div>
                    {integration.is_active ? (
                      <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-green-500/20 text-green-300 border border-green-400/30">
                        Active
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-slate-500/20 text-slate-400 border border-slate-400/30">
                        Inactive
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-300 mb-2 truncate">
                    {integration.account_name || integration.account_id}
                  </p>
                  {lastSync ? (
                    <div className="flex items-center space-x-1 text-xs text-slate-400">
                      <ArrowPathIcon className="w-3 h-3" />
                      <span>
                        {syncAgo < 60
                          ? `${syncAgo}m ago`
                          : syncAgo < 1440
                          ? `${Math.floor(syncAgo / 60)}h ago`
                          : `${Math.floor(syncAgo / 1440)}d ago`}
                      </span>
                    </div>
                  ) : (
                    <div className="flex items-center space-x-1 text-xs text-yellow-400">
                      <ExclamationTriangleIcon className="w-3 h-3" />
                      <span>Never synced</span>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Recent Leads Card */}
      <div className="bg-white/5 backdrop-blur-xl rounded-xl shadow-sm border border-white/10 overflow-hidden">
        <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between bg-white/5">
          <div className="flex items-center space-x-2">
            <ArrowTrendingUpIcon className="w-5 h-5 text-emerald-400" />
            <h2 className="text-lg font-semibold text-white">Recent Leads</h2>
          </div>
          <Link
            to="/leads"
            className="text-sm font-medium text-emerald-400 hover:text-emerald-300 transition-colors"
          >
            View all →
          </Link>
        </div>
        
        <div className="overflow-x-auto">
          {(isLoading || isLoadingAll) ? (
            <div className="p-8 text-center">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-400"></div>
              <p className="mt-2 text-sm text-slate-400">Loading leads...</p>
            </div>
          ) : leads.length === 0 ? (
            <div className="p-8 text-center">
              <UserGroupIcon className="w-12 h-12 text-slate-500 mx-auto mb-3" />
              <p className="text-sm text-slate-400">No leads found</p>
              <Link
                to="/integrations"
                className="mt-2 inline-block text-sm text-emerald-400 hover:text-emerald-300"
              >
                Connect an integration to get started
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-white/10">
              {leads.map((lead) => {
                const platformBadge = getPlatformBadge(lead.platform)
                return (
                  <div
                    key={lead.id}
                    className="px-5 py-4 hover:bg-white/5 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4 flex-1 min-w-0">
                        {/* Avatar/Initial */}
                        <div className="flex-shrink-0">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center text-white font-semibold text-sm">
                            {lead.name ? lead.name.charAt(0).toUpperCase() : '?'}
                          </div>
                        </div>

                        {/* Lead Info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center space-x-2 mb-1 flex-wrap">
                            <p className="text-sm font-semibold text-white truncate">
                              {lead.name || 'Unknown'}
                            </p>
                            <span className={`px-2 py-0.5 text-xs font-medium rounded-full border ${platformBadge.color} flex items-center space-x-1 flex-shrink-0`}>
                              <span>{platformBadge.icon}</span>
                              <span className="capitalize">{lead.platform}</span>
                            </span>
                            {lead.status && (
                              <span className={`px-2 py-0.5 text-xs font-medium rounded-full border ${statusConfig[lead.status]?.color || 'bg-slate-500/20 text-slate-300 border-slate-400/30'} flex items-center space-x-1 flex-shrink-0`}>
                                <span className="capitalize">{lead.status}</span>
                              </span>
                            )}
                          </div>
                          <div className="flex items-center space-x-4 text-xs text-slate-400">
                            {lead.email && (
                              <div className="flex items-center space-x-1">
                                <EnvelopeIcon className="w-3.5 h-3.5" />
                                <span className="truncate">{lead.email}</span>
                              </div>
                            )}
                            {lead.phone && (
                              <div className="flex items-center space-x-1">
                                <PhoneIcon className="w-3.5 h-3.5" />
                                <span>{lead.phone}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Right Side Info */}
                      <div className="flex items-center space-x-4 flex-shrink-0 ml-4">
                        <div className="text-right">
                          {lead.campaign_name && (
                            <p className="text-xs font-medium text-white mb-1">
                              {lead.campaign_name}
                            </p>
                          )}
                          <div className="flex items-center space-x-1 text-xs text-slate-400">
                            <CalendarIcon className="w-3.5 h-3.5" />
                            <span>{new Date(lead.lead_created_time).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Link
          to="/integrations"
          className="bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-xl p-5 text-white hover:from-emerald-600 hover:to-emerald-700 transition-all shadow-lg shadow-emerald-500/40 hover:shadow-xl"
        >
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold mb-1">Connect Integration</h3>
              <p className="text-sm text-emerald-100">Link your advertising platforms</p>
            </div>
            <LinkIcon className="w-8 h-8 text-emerald-200" />
          </div>
        </Link>

        <Link
          to="/leads"
          className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl p-5 text-white hover:from-blue-600 hover:to-blue-700 transition-all shadow-lg shadow-blue-500/40 hover:shadow-xl"
        >
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold mb-1">View All Leads</h3>
              <p className="text-sm text-blue-100">Manage and track your leads</p>
            </div>
            <UserGroupIcon className="w-8 h-8 text-blue-200" />
          </div>
        </Link>
      </div>
    </div>
  )
}

export default Dashboard
