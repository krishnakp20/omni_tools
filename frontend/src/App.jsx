import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from 'react-query'
import { AuthProvider } from './contexts/AuthContext'
import PrivateRoute from './components/PrivateRoute'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Dashboard from './pages/Dashboard'
import Integrations from './pages/Integrations'
import Leads from './pages/Leads'
import FieldMapping from './pages/FieldMapping'
import OAuthSettings from './pages/OAuthSettings'
import OAuthCallback from './pages/OAuthCallback'
import FacebookSetupHelp from './pages/FacebookSetupHelp'
import PrivacyPolicy from './pages/PrivacyPolicy'
import Layout from './components/Layout'

const queryClient = new QueryClient()

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Router>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/oauth/facebook/callback" element={<OAuthCallback />} />
            <Route path="/oauth/instagram/callback" element={<OAuthCallback />} />
            <Route path="/oauth/google/callback" element={<OAuthCallback />} />
            <Route
              path="/"
              element={
                <PrivateRoute>
                  <Layout>
                    <Dashboard />
                  </Layout>
                </PrivateRoute>
              }
            />
            <Route
              path="/leads"
              element={
                <PrivateRoute>
                  <Layout>
                    <Leads />
                  </Layout>
                </PrivateRoute>
              }
            />
            <Route
              path="/integrations"
              element={
                <PrivateRoute>
                  <Layout>
                    <Integrations />
                  </Layout>
                </PrivateRoute>
              }
            />
            <Route
              path="/field-mapping"
              element={
                <PrivateRoute>
                  <Layout>
                    <FieldMapping />
                  </Layout>
                </PrivateRoute>
              }
            />
            <Route
              path="/oauth-settings"
              element={
                <PrivateRoute>
                  <Layout>
                    <OAuthSettings />
                  </Layout>
                </PrivateRoute>
              }
            />
            <Route
              path="/help/facebook-setup"
              element={
                <PrivateRoute>
                  <Layout>
                    <FacebookSetupHelp />
                  </Layout>
                </PrivateRoute>
              }
            />
            <Route
              path="/privacy-policy"
              element={
                <PrivacyPolicy />
              }
            />
          </Routes>
        </Router>
      </AuthProvider>
    </QueryClientProvider>
  )
}

export default App
