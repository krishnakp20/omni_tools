# OAuth Integration Flow

This document explains how OAuth integration works for Facebook, Instagram, and Google Ads.

## Overview

The application uses OAuth 2.0 to authenticate and authorize access to third-party advertising platforms. Each platform has its own OAuth flow, but they follow similar patterns.

## Facebook & Instagram OAuth Flow

### Step 1: Initiate OAuth

When a user clicks "Connect Facebook" or "Connect Instagram":

1. Frontend calls backend endpoint: `POST /api/v1/integrations/facebook/connect` or `/api/v1/integrations/instagram/connect`
2. Backend generates OAuth URL using Facebook Graph API
3. User is redirected to Facebook authorization page

### Step 2: User Authorization

1. User logs in to Facebook
2. User grants permissions (leads_retrieval, ads_read, business_management)
3. Facebook redirects back to callback URL with authorization code

### Step 3: Exchange Code for Token

1. Backend receives authorization code in callback
2. Backend exchanges code for access token using Facebook Graph API
3. Access token is stored securely in database

### Step 4: Store Integration

1. Integration record is created/updated in database
2. Access token, refresh token (if available), and expiration are stored
3. Integration is marked as active

## Google Ads OAuth Flow

### Step 1: Initiate OAuth

1. Frontend calls: `POST /api/v1/integrations/google/connect`
2. Backend generates Google OAuth URL
3. User is redirected to Google authorization page

### Step 2: User Authorization

1. User logs in to Google account
2. User grants access to Google Ads API
3. Google redirects back with authorization code

### Step 3: Exchange Code for Token

1. Backend exchanges code for access token and refresh token
2. Tokens are stored in database
3. Refresh token is used to get new access tokens when they expire

## Token Management

### Access Tokens

- Short-lived (typically 1-2 hours)
- Used for API requests
- Stored encrypted in database

### Refresh Tokens

- Long-lived (can be revoked)
- Used to obtain new access tokens
- Stored securely in database

### Token Refresh

When an access token expires:

1. Backend detects expired token
2. Uses refresh token to get new access token
3. Updates database with new token
4. Continues API requests

## Lead Synchronization

### Automatic Sync

- Runs periodically based on `sync_frequency_minutes` setting
- Can be triggered manually via API
- Uses Celery for background tasks (optional)

### Manual Sync

Users can trigger sync via:
- Frontend: Click "Sync Now" button
- API: `POST /api/v1/leads/sync?integration_id={id}`

### Sync Process

1. Fetch leads from platform API
2. Apply field mappings
3. Transform to standardized format
4. Store in database
5. Update `last_sync_at` timestamp

## Field Mapping

### Purpose

Different platforms use different field names. Field mapping allows clients to map platform-specific fields to standardized system fields.

### Example

Facebook might return:
```json
{
  "full_name": "John Doe",
  "email_address": "john@example.com",
  "phone_number": "+1234567890"
}
```

With field mapping:
- `full_name` → `name`
- `email_address` → `email`
- `phone_number` → `phone`

System stores:
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "+1234567890"
}
```

### Implementation

1. Client creates field mappings via UI or API
2. Mappings stored in `field_mappings` table
3. During sync, mappings are applied before storing leads

## Security Considerations

### Token Storage

- Tokens encrypted at rest
- Never exposed in API responses
- Stored per-client (multi-tenant isolation)

### API Permissions

- Request minimum required permissions
- Regularly review and audit permissions
- Allow users to revoke access

### Error Handling

- Handle token expiration gracefully
- Retry with refresh token on 401 errors
- Log errors for monitoring

## Testing OAuth Flow

### Development

1. Use test Facebook/Google apps
2. Set up localhost redirect URIs
3. Test with sandbox accounts

### Production

1. Use production OAuth apps
2. Configure production redirect URIs
3. Monitor token refresh rates
4. Set up alerts for failures

## Troubleshooting

### Common Issues

1. **Invalid redirect URI**
   - Ensure redirect URI matches exactly in OAuth app settings

2. **Token expiration**
   - Check refresh token is stored
   - Verify refresh token is still valid

3. **Permission errors**
   - Verify required permissions are granted
   - Check API access level

4. **Rate limiting**
   - Implement exponential backoff
   - Respect platform rate limits

## API Endpoints

### Integrations

- `GET /api/v1/integrations` - List integrations
- `POST /api/v1/integrations/facebook/connect` - Connect Facebook
- `POST /api/v1/integrations/instagram/connect` - Connect Instagram
- `POST /api/v1/integrations/google/connect` - Connect Google Ads
- `DELETE /api/v1/integrations/{id}` - Disconnect integration

### Field Mapping

- `GET /api/v1/field-mapping` - Get mappings
- `POST /api/v1/field-mapping` - Create mapping

### Leads

- `POST /api/v1/leads/sync` - Trigger sync
