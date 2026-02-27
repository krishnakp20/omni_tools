import React from 'react'

const PrivacyPolicy = () => {
  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="bg-white/5 backdrop-blur-xl rounded-xl border border-white/10 p-6 sm:p-8 text-slate-200 space-y-4">
        <h1 className="text-2xl sm:text-3xl font-bold text-white">Privacy Policy</h1>
        <p className="text-sm text-slate-300">
          This Privacy Policy explains how we collect, use, store and protect personal data processed
          through the PMS Lead Management application (the &quot;Service&quot;).
        </p>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-emerald-300">1. Controller</h2>
          <p className="text-sm text-slate-300">
            The Service is operated by your organization (the &quot;Company&quot;). The Company is
            responsible for the processing of personal data within this application.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-emerald-300">2. Data We Collect</h2>
          <p className="text-sm text-slate-300">Depending on how you use the Service, we may process:</p>
          <ul className="list-disc list-inside text-sm text-slate-300 space-y-1">
            <li>Lead data: name, email address, phone number and other fields sent from ad platforms or forms.</li>
            <li>Campaign and account data: campaign names, ad set names, account identifiers.</li>
            <li>User account data: full name, email address, role and client association.</li>
            <li>Technical data: IP address, timestamps, audit logs of user actions inside the app.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-emerald-300">3. How We Use Data</h2>
          <p className="text-sm text-slate-300">We use this data in order to:</p>
          <ul className="list-disc list-inside text-sm text-slate-300 space-y-1">
            <li>Collect and centralize leads from integrated platforms (e.g. Facebook, Instagram, Google Ads).</li>
            <li>Display dashboards, reports and lead management tools to authorized users.</li>
            <li>Manage client accounts, subscriptions and user access.</li>
            <li>Maintain security, logging and auditing of actions taken in the Service.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-emerald-300">4. Data Sources</h2>
          <p className="text-sm text-slate-300">
            Lead and campaign data is typically received via API from integrated advertising platforms such as
            Facebook / Instagram (Meta) and Google Ads, or from web forms and CRM integrations configured by
            your Company or its clients.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-emerald-300">5. Legal Basis</h2>
          <p className="text-sm text-slate-300">
            The legal basis for processing is the legitimate interest of the Company and its clients to manage
            leads and marketing performance, and/or the performance of contracts with those clients. Where
            required, the Company is responsible for obtaining any necessary consents from end users.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-emerald-300">6. Data Retention</h2>
          <p className="text-sm text-slate-300">
            Data is retained for as long as needed to provide the Service to the Company and its clients, or as
            required by applicable law. Leads and integrations can be deleted by authorized users at any time
            through the application or by contacting the Company.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-emerald-300">7. Data Sharing</h2>
          <p className="text-sm text-slate-300">
            We do not sell personal data. Data may be shared with:
          </p>
          <ul className="list-disc list-inside text-sm text-slate-300 space-y-1">
            <li>Advertising and CRM platforms that you explicitly connect as integrations.</li>
            <li>Service providers that host or maintain the application infrastructure.</li>
            <li>Authorities, where required by law.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-emerald-300">8. Security</h2>
          <p className="text-sm text-slate-300">
            We implement reasonable technical and organizational measures to protect personal data, including
            authenticated access, role-based permissions, logging/audit trails and encryption in transit between
            browser and server (when deployed over HTTPS).
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-emerald-300">9. Your Rights</h2>
          <p className="text-sm text-slate-300">
            Depending on your jurisdiction, you may have rights to access, correct, delete or restrict processing
            of your personal data. End users should contact the Company (or its client that collected the lead)
            to exercise these rights. We will assist the Company in responding to such requests where applicable.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-emerald-300">10. Contact</h2>
          <p className="text-sm text-slate-300">
            For questions about this policy or how your data is handled in this application, please contact the
            Company using the contact details shown on its main website.
          </p>
        </section>

        <p className="text-xs text-slate-500">
          This in-app Privacy Policy is provided for development and testing. For production use, you should
          review it with your legal team and host it on your public website over HTTPS.
        </p>
      </div>
    </div>
  )
}

export default PrivacyPolicy

