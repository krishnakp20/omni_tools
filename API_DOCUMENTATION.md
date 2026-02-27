# API Documentation

## Base URL

```
http://localhost:8000/api/v1
```

## Authentication

All endpoints (except auth endpoints) require JWT authentication.

Include the token in the Authorization header:
```
Authorization: Bearer <access_token>
```

## Endpoints

### Authentication

#### Sign Up
```http
POST /auth/signup
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "full_name": "John Doe",
  "client_name": "Acme Corp"
}
```

#### Login
```http
POST /auth/login
Content-Type: application/x-www-form-urlencoded

username=user@example.com&password=password123
```

Response:
```json
{
  "access_token": "eyJ...",
  "refresh_token": "eyJ...",
  "token_type": "bearer"
}
```

#### Refresh Token
```http
POST /auth/refresh
Content-Type: application/json

{
  "refresh_token": "eyJ..."
}
```

#### Get Current User
```http
GET /auth/me
Authorization: Bearer <token>
```

### Integrations

#### List Integrations
```http
GET /integrations
Authorization: Bearer <token>
```

#### Connect Facebook
```http
POST /integrations/facebook/connect
Authorization: Bearer <token>
Content-Type: application/json

{
  "platform": "facebook",
  "account_id": "123456789",
  "account_name": "My Facebook Account",
  "access_token": "EAAB...",
  "refresh_token": "optional",
  "token_expires_at": "2024-12-31T23:59:59"
}
```

#### Connect Instagram
```http
POST /integrations/instagram/connect
Authorization: Bearer <token>
Content-Type: application/json

{
  "platform": "instagram",
  "account_id": "123456789",
  "account_name": "My Instagram Account",
  "access_token": "IGQVJ...",
  "refresh_token": "optional",
  "token_expires_at": "2024-12-31T23:59:59"
}
```

#### Connect Google Ads
```http
POST /integrations/google/connect
Authorization: Bearer <token>
Content-Type: application/json

{
  "platform": "google_ads",
  "account_id": "123-456-7890",
  "account_name": "My Google Ads Account",
  "access_token": "ya29...",
  "refresh_token": "1//...",
  "token_expires_at": "2024-12-31T23:59:59"
}
```

#### Disconnect Integration
```http
DELETE /integrations/{integration_id}
Authorization: Bearer <token>
```

### Leads

#### List Leads
```http
GET /leads?platform=facebook&page=1&page_size=20&search=john
Authorization: Bearer <token>
```

Query Parameters:
- `platform` (optional): facebook, instagram, google_ads
- `campaign_id` (optional): Filter by campaign
- `status` (optional): new, contacted, qualified, converted, lost
- `date_from` (optional): ISO 8601 date
- `date_to` (optional): ISO 8601 date
- `search` (optional): Search by name, email, phone
- `page` (default: 1): Page number
- `page_size` (default: 20): Items per page

Response:
```json
{
  "leads": [
    {
      "id": 1,
      "client_id": 1,
      "integration_id": 1,
      "campaign_id": 1,
      "platform": "facebook",
      "platform_lead_id": "123456",
      "name": "John Doe",
      "email": "john@example.com",
      "phone": "+1234567890",
      "source": "facebook",
      "campaign_name": "Summer Sale",
      "ad_set": "Ad Set 1",
      "keyword": null,
      "lead_created_time": "2024-01-15T10:30:00",
      "status": "new",
      "notes": null,
      "created_at": "2024-01-15T10:30:00"
    }
  ],
  "total": 100,
  "page": 1,
  "page_size": 20,
  "total_pages": 5
}
```

#### Get Lead
```http
GET /leads/{lead_id}
Authorization: Bearer <token>
```

#### Update Lead
```http
PATCH /leads/{lead_id}
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "contacted",
  "notes": "Called customer, interested in product"
}
```

#### Delete Lead
```http
DELETE /leads/{lead_id}
Authorization: Bearer <token>
```

#### Sync Leads
```http
POST /leads/sync?integration_id=1
Authorization: Bearer <token>
```

### Field Mapping

#### Get Field Mappings
```http
GET /field-mapping?platform=facebook
Authorization: Bearer <token>
```

#### Create Field Mapping
```http
POST /field-mapping
Authorization: Bearer <token>
Content-Type: application/json

{
  "platform": "facebook",
  "platform_field": "full_name",
  "system_field": "name",
  "is_active": true
}
```

## Error Responses

### 400 Bad Request
```json
{
  "detail": "Validation error message"
}
```

### 401 Unauthorized
```json
{
  "detail": "Could not validate credentials"
}
```

### 403 Forbidden
```json
{
  "detail": "Not enough permissions"
}
```

### 404 Not Found
```json
{
  "detail": "Resource not found"
}
```

### 500 Internal Server Error
```json
{
  "detail": "Internal server error"
}
```

## Rate Limiting

API requests are rate-limited to prevent abuse. Limits:
- 100 requests per minute per user
- 1000 requests per hour per client

Rate limit headers:
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1640995200
```

## Pagination

List endpoints support pagination:
- `page`: Page number (starts at 1)
- `page_size`: Items per page (max 100)

Response includes:
- `total`: Total number of items
- `page`: Current page
- `page_size`: Items per page
- `total_pages`: Total number of pages

## Filtering

Most list endpoints support filtering:
- Date ranges: `date_from`, `date_to`
- Status: `status`
- Platform: `platform`
- Search: `search` (searches name, email, phone)

## Sorting

Default sorting:
- Leads: `lead_created_time` descending (newest first)

## Webhooks (Future)

Webhooks will be available for:
- New lead created
- Lead status updated
- Integration disconnected

## Interactive API Documentation

Visit `http://localhost:8000/docs` for interactive Swagger UI documentation.
