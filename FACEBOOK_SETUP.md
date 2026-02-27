# Facebook OAuth Setup Guide

## Step 1: Create Facebook App

1. **Go to Facebook Developers**
   - Visit: https://developers.facebook.com/
   - Log in with your Facebook account

2. **Create a New App**
   - Click "My Apps" → "Create App"
   - Choose "Business" as the app type
   - Fill in:
     - App Name: "Lead Management" (or your preferred name)
     - App Contact Email: Your email
   - Click "Create App"

## Step 2: Configure Facebook Login

1. **Add Facebook Login Product**
   - In your app dashboard, click "Add Product"
   - Find "Facebook Login" and click "Set Up"
   - Choose "Web" platform

2. **Configure OAuth Settings**
   - Go to: **Settings → Basic**
   - Note down:
     - **App ID** (you'll need this)
     - **App Secret** (click "Show" to reveal it)
   
   - Scroll down to **"Valid OAuth Redirect URIs"**
   - Add this URI:
     ```
     http://localhost:3000/oauth/facebook/callback
     ```
   - Click "Save Changes"

## Step 3: Request Permissions

1. **Go to App Review → Permissions and Features**
   - Request these permissions:
     - `leads_retrieval` - To access lead data
     - `ads_read` - To read ad campaigns
     - `business_management` - To manage business assets

2. **For Development/Testing:**
   - Add yourself as a "Test User" or "Admin"
   - You can test without app review approval

## Step 4: Update Your .env File

Open `backend/.env` and replace the placeholder values:

```env
FACEBOOK_APP_ID=your-actual-app-id-here
FACEBOOK_APP_SECRET=your-actual-app-secret-here
FACEBOOK_REDIRECT_URI=http://localhost:3000/oauth/facebook/callback
```

**Example:**
```env
FACEBOOK_APP_ID=1234567890123456
FACEBOOK_APP_SECRET=abc123def456ghi789jkl012mno345pq
FACEBOOK_REDIRECT_URI=http://localhost:3000/oauth/facebook/callback
```

## Step 5: Restart Backend Server

After updating `.env`, restart your backend:

```bash
# Stop current server (Ctrl+C)
# Then restart:
cd backend
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

## Step 6: Test the Integration

1. Go to your app: http://localhost:3000/integrations
2. Click "Connect Facebook"
3. You should see Facebook login page
4. After login, Facebook will redirect back to your app

## Troubleshooting

### "Invalid App ID" Error
- Make sure you copied the App ID correctly (no spaces)
- Verify the App ID in Facebook Developer Console matches your .env file
- Restart the backend server after updating .env

### "Redirect URI Mismatch" Error
- Ensure the redirect URI in Facebook App settings exactly matches:
  `http://localhost:3000/oauth/facebook/callback`
- No trailing slashes, exact match required

### "App Not Setup" Error
- Make sure you've added "Facebook Login" product to your app
- Verify you've configured the OAuth redirect URI in app settings

### "Permissions Not Granted" Error
- Add yourself as a test user in App Dashboard
- Or submit your app for review to get permissions approved

## Important Notes

- **Development Mode**: Your app starts in "Development Mode"
  - Only you and test users can use it
  - Perfect for testing!

- **Production**: When ready for production:
  - Submit your app for review
  - Update redirect URI to your production domain
  - Update .env with production values

## Quick Checklist

- [ ] Created Facebook App
- [ ] Added Facebook Login product
- [ ] Got App ID and App Secret
- [ ] Added redirect URI: `http://localhost:3000/oauth/facebook/callback`
- [ ] Updated `.env` file with real values
- [ ] Restarted backend server
- [ ] Tested the connection
