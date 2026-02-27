# Client-Specific OAuth Credentials Setup

## Overview

Each client can now configure their own OAuth credentials (Facebook App ID/Secret, Instagram, Google Ads) instead of sharing global credentials. This allows for better multi-tenant isolation and flexibility.

## How It Works

1. **Client signs up** → Creates account and client record
2. **Client configures OAuth credentials** → Goes to "OAuth Settings" page
3. **Client adds their credentials** → Facebook App ID, App Secret, etc.
4. **OAuth flow uses client credentials** → When connecting integrations, uses client-specific credentials
5. **Fallback to global** → If client hasn't configured credentials, falls back to `.env` global settings

## Step 1: Run Database Migration

First, add the OAuth credential fields to the `clients` table:

```bash
mysql -u root -p lead_managements < database/migration_add_client_oauth.sql
```

Or run the SQL manually:

```sql
USE lead_managements;

ALTER TABLE clients
ADD COLUMN facebook_app_id VARCHAR(255) NULL AFTER subscription_tier,
ADD COLUMN facebook_app_secret VARCHAR(500) NULL AFTER facebook_app_id,
ADD COLUMN instagram_app_id VARCHAR(255) NULL AFTER facebook_app_secret,
ADD COLUMN instagram_app_secret VARCHAR(500) NULL AFTER instagram_app_id,
ADD COLUMN google_client_id VARCHAR(255) NULL AFTER instagram_app_secret,
ADD COLUMN google_client_secret VARCHAR(500) NULL AFTER google_client_id,
ADD COLUMN google_developer_token VARCHAR(500) NULL AFTER google_client_secret,
ADD INDEX idx_facebook_app_id (facebook_app_id);
```

## Step 2: Restart Backend Server

After running the migration, restart your backend server:

```bash
cd backend
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

## Step 3: Configure OAuth Credentials (Client Side)

### Option A: Via UI (Recommended)

1. **Login to your account**
2. **Navigate to "OAuth Settings"** in the sidebar
3. **Enter your credentials:**
   - Facebook App ID
   - Facebook App Secret
   - Instagram App ID/Secret (if needed)
   - Google Client ID/Secret/Developer Token (if needed)
4. **Click "Save Credentials"**

### Option B: Via API

```bash
curl -X PUT http://localhost:8000/api/v1/integrations/oauth-credentials \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "facebook_app_id": "your-app-id",
    "facebook_app_secret": "your-app-secret"
  }'
```

## Step 4: Test the Integration

1. Go to **Integrations** page
2. Click **"Connect Facebook"**
3. The OAuth flow will now use your client-specific credentials
4. After authorization, the integration will be created

## Priority Order

The system uses credentials in this order:

1. **Client-specific credentials** (from `clients` table)
2. **Global credentials** (from `.env` file)

If neither is configured, you'll get an error asking you to configure credentials.

## API Endpoints

### Get OAuth Credentials
```
GET /api/v1/integrations/oauth-credentials
```
Returns current client's OAuth credentials (secrets are masked).

### Update OAuth Credentials
```
PUT /api/v1/integrations/oauth-credentials
Body: {
  "facebook_app_id": "...",
  "facebook_app_secret": "...",
  ...
}
```
Updates OAuth credentials for the current client.

## Security Notes

- **Secrets are stored in plain text** in the database (for development)
- **In production**, consider encrypting secrets before storing
- **Secrets are masked** in API responses (shown as `***`)
- **Only client admins** should have access to OAuth Settings

## For New Clients

When a new client signs up:

1. They can immediately use global credentials (if configured in `.env`)
2. Or they can configure their own credentials in "OAuth Settings"
3. Once configured, their integrations will use their own credentials

## Troubleshooting

### "FACEBOOK_APP_ID not configured"
- Configure credentials in OAuth Settings page
- Or ensure global credentials are set in `.env`

### Credentials not saving
- Check backend logs for errors
- Verify database migration was run
- Ensure you're logged in as a client admin

### OAuth still using global credentials
- Verify client-specific credentials are saved correctly
- Check database: `SELECT facebook_app_id FROM clients WHERE id = YOUR_CLIENT_ID`
- Restart backend server after updating credentials
