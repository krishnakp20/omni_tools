import React from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeftIcon } from '@heroicons/react/24/outline'

const FacebookSetupHelp = () => (
  <div className="max-w-3xl mx-auto space-y-8">
    <div className="flex items-center gap-3">
      <Link
        to="/oauth-settings"
        className="inline-flex items-center text-sm text-slate-400 hover:text-emerald-400 transition-colors"
      >
        <ArrowLeftIcon className="w-4 h-4 mr-1" />
        Back to OAuth Settings
      </Link>
    </div>

    <div className="bg-white/5 backdrop-blur-xl rounded-xl border border-white/10 p-6 sm:p-8 text-slate-200 space-y-6">
      <h1 className="text-2xl font-bold text-white">Facebook OAuth Setup Guide</h1>

      <section>
        <h2 className="text-lg font-semibold text-emerald-300 mb-2">Step 1: Create Facebook App</h2>
        <ul className="list-disc list-inside space-y-1 text-sm">
          <li>Go to <a href="https://developers.facebook.com/" target="_blank" rel="noopener noreferrer" className="text-emerald-400 hover:underline">developers.facebook.com</a></li>
          <li>Log in with your Facebook account</li>
          <li>Click &quot;My Apps&quot; → &quot;Create App&quot;</li>
          <li>Choose &quot;Business&quot; as the app type</li>
          <li>Fill in App Name and App Contact Email, then click &quot;Create App&quot;</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-semibold text-emerald-300 mb-2">Step 2: Configure Facebook Login</h2>
        <ul className="list-disc list-inside space-y-1 text-sm">
          <li>In your app dashboard, click &quot;Add Product&quot;</li>
          <li>Find &quot;Facebook Login&quot; and click &quot;Set Up&quot;</li>
          <li>Choose &quot;Web&quot; platform</li>
          <li>Go to <strong>Settings → Basic</strong> and note your <strong>App ID</strong> and <strong>App Secret</strong></li>
          <li>Under <strong>Valid OAuth Redirect URIs</strong>, add: <code className="px-1.5 py-0.5 rounded bg-slate-800 text-emerald-300 text-xs">http://localhost:3000/oauth/facebook/callback</code></li>
          <li>Click &quot;Save Changes&quot;</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-semibold text-emerald-300 mb-2">Step 3: Request Permissions</h2>
        <p className="text-sm mb-2">In App Review → Permissions and Features, request:</p>
        <ul className="list-disc list-inside space-y-1 text-sm">
          <li><code className="px-1.5 py-0.5 rounded bg-slate-800 text-xs">leads_retrieval</code> – lead data</li>
          <li><code className="px-1.5 py-0.5 rounded bg-slate-800 text-xs">ads_read</code> – ad campaigns</li>
          <li><code className="px-1.5 py-0.5 rounded bg-slate-800 text-xs">business_management</code> – business assets</li>
        </ul>
        <p className="text-sm mt-2 text-slate-400">For development, add yourself as a Test User or Admin.</p>
      </section>

      <section>
        <h2 className="text-lg font-semibold text-emerald-300 mb-2">Step 4: Add Credentials in This App</h2>
        <p className="text-sm mb-2">In <strong>OAuth Settings</strong> (or in <code className="px-1.5 py-0.5 rounded bg-slate-800 text-xs">backend/.env</code>):</p>
        <pre className="text-xs bg-slate-900/80 rounded-lg p-4 overflow-x-auto border border-white/10">
{`FACEBOOK_APP_ID=your-actual-app-id
FACEBOOK_APP_SECRET=your-actual-app-secret
FACEBOOK_REDIRECT_URI=http://localhost:3000/oauth/facebook/callback`}
        </pre>
      </section>

      <section>
        <h2 className="text-lg font-semibold text-emerald-300 mb-2">Step 5: Restart & Test</h2>
        <p className="text-sm">Restart the backend server after updating .env, then go to Integrations and click &quot;Connect Facebook&quot;.</p>
      </section>

      <section>
        <h2 className="text-lg font-semibold text-emerald-300 mb-2">Troubleshooting</h2>
        <ul className="space-y-3 text-sm">
          <li>
            <strong className="text-slate-200">App Not Active / App Not Accessible:</strong>
            <ul className="list-disc list-inside ml-4 mt-1 space-y-1 text-slate-300">
              <li>Go to your Facebook App Dashboard → <strong>Settings → Basic</strong></li>
              <li>Check the <strong>App Mode</strong> section at the top</li>
              <li>If it says &quot;Development Mode&quot;, you need to add test users:
                <ul className="list-disc list-inside ml-4 mt-1">
                  <li>Go to <strong>Roles → Test Users</strong></li>
                  <li>Click &quot;Add Test Users&quot; and add yourself</li>
                  <li>Or add yourself as an <strong>Admin</strong> in <strong>Roles → Roles</strong></li>
                </ul>
              </li>
              <li>Alternatively, switch to <strong>Live Mode</strong> (requires app review for production)</li>
              <li>Make sure your Facebook account is added as an Admin, Developer, or Tester in the app</li>
            </ul>
          </li>
          <li><strong className="text-slate-200">Invalid App ID:</strong> Copy App ID with no spaces; restart backend after changing .env.</li>
          <li><strong className="text-slate-200">Redirect URI Mismatch:</strong> Use exactly <code className="px-1.5 py-0.5 rounded bg-slate-800 text-xs">http://localhost:3000/oauth/facebook/callback</code> (no trailing slash).</li>
          <li><strong className="text-slate-200">App Not Setup:</strong> Add the Facebook Login product and set the OAuth redirect URI.</li>
        </ul>
      </section>

      <div className="pt-4 border-t border-white/10">
        <Link
          to="/oauth-settings"
          className="inline-flex items-center text-emerald-400 hover:text-emerald-300 font-medium"
        >
          <ArrowLeftIcon className="w-4 h-4 mr-2" />
          Back to OAuth Settings
        </Link>
      </div>
    </div>
  </div>
)

export default FacebookSetupHelp
