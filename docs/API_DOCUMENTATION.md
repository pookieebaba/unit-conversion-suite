# Unit Conversion Suite — API Documentation

Base URL: `http://localhost:5000/api`

---

## Authentication

All protected endpoints require a Bearer token in the header:
```
Authorization: Bearer <your_jwt_token>
```

---

## 1. Auth Endpoints

### POST /auth/register
Create a new user account.

**Body:**
```json
{
  "name": "Shubham Sood",
  "email": "shubham@example.com",
  "password": "secret123"
}
```

**Response 201:**
```json
{
  "success": true,
  "message": "Registration successful",
  "token": "eyJhbGc...",
  "user": {
    "_id": "...",
    "name": "Shubham Sood",
    "email": "shubham@example.com",
    "role": "user",
    "preferredTheme": "light",
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
}
```

---

### POST /auth/login
Log in with existing credentials.

**Body:**
```json
{
  "email": "shubham@example.com",
  "password": "secret123"
}
```

**Response 200:**
```json
{
  "success": true,
  "token": "eyJhbGc...",
  "user": { "...": "..." }
}
```

---

### GET /auth/me *(protected)*
Get the currently authenticated user.

**Response 200:**
```json
{
  "success": true,
  "user": { "...": "..." }
}
```

---

## 2. Conversion Endpoints

### GET /convert/categories
Get list of all supported categories.

**Response 200:**
```json
{
  "success": true,
  "categories": ["length","weight","temperature","area","volume","speed","time","currency","data"]
}
```

---

### GET /convert/units/:category
Get all unit names for a category.

**Example:** `GET /convert/units/length`

**Response 200:**
```json
{
  "success": true,
  "category": "length",
  "units": ["millimeter","centimeter","meter","kilometer","inch","foot","yard","mile"]
}
```

---

### POST /convert *(auth optional — history saved when logged in)*
Perform a unit conversion.

**Body:**
```json
{
  "category": "length",
  "fromUnit": "kilometer",
  "toUnit": "mile",
  "value": 100
}
```

**Response 200:**
```json
{
  "success": true,
  "result": 62.137119,
  "formula": "100 kilometer = 62.137119 mile",
  "category": "length",
  "fromUnit": "kilometer",
  "toUnit": "mile",
  "inputValue": 100
}
```

---

## 3. History Endpoints *(all protected)*

### GET /history
Get paginated conversion history.

**Query params:** `?page=1&limit=20&category=length`

**Response 200:**
```json
{
  "success": true,
  "records": [ { "...": "..." } ],
  "pagination": { "page": 1, "limit": 20, "total": 45, "pages": 3 }
}
```

---

### DELETE /history/:id
Delete a specific history record.

---

### DELETE /history
Clear all history for the authenticated user.

---

## 4. Favorites Endpoints *(all protected)*

### GET /favorites
Get all saved favorites.

### POST /favorites
Save a conversion as a favorite.

**Body:**
```json
{
  "category": "temperature",
  "fromUnit": "celsius",
  "toUnit": "fahrenheit",
  "label": "°C to °F"
}
```

### DELETE /favorites/:id
Remove a favorite.

---

## 5. User Endpoints *(all protected)*

### GET /users/profile
Get user profile.

### PUT /users/profile
Update profile fields.

**Body (all optional):**
```json
{
  "name": "New Name",
  "preferredTheme": "dark"
}
```

### PUT /users/change-password
Change password.

**Body:**
```json
{
  "currentPassword": "oldpass",
  "newPassword": "newpass123"
}
```

---

## 6. Admin Endpoints *(protected + admin role)*

### GET /admin/users?page=1
Get paginated list of all users.

### GET /admin/stats
Get platform statistics.

**Response:**
```json
{
  "success": true,
  "stats": {
    "totalUsers": 42,
    "activeUsers": 40,
    "totalConversions": 1254,
    "topCategories": [
      { "_id": "length", "count": 320 }
    ]
  }
}
```

### PUT /admin/users/:id/toggle
Toggle user active/inactive status.

---

## Error Responses

All errors follow this shape:
```json
{
  "success": false,
  "message": "Descriptive error message",
  "field": "email"   // present on validation errors only
}
```

| Code | Meaning |
|------|---------|
| 400  | Bad request / conversion error |
| 401  | Not authenticated |
| 403  | Forbidden (wrong role) |
| 404  | Resource not found |
| 409  | Conflict (duplicate) |
| 422  | Validation error |
| 429  | Rate limit exceeded |
| 500  | Internal server error |

---

## Supported Units

### Length
`millimeter`, `centimeter`, `meter`, `kilometer`, `inch`, `foot`, `yard`, `mile`, `nautical_mile`, `micrometer`

### Weight
`microgram`, `milligram`, `gram`, `kilogram`, `metric_ton`, `ounce`, `pound`, `stone`, `us_ton`, `uk_ton`

### Temperature
`celsius`, `fahrenheit`, `kelvin`, `rankine`

### Area
`square_millimeter`, `square_centimeter`, `square_meter`, `square_kilometer`, `square_inch`, `square_foot`, `square_yard`, `acre`, `hectare`, `square_mile`

### Volume
`milliliter`, `centiliter`, `deciliter`, `liter`, `cubic_meter`, `cubic_inch`, `cubic_foot`, `us_gallon`, `uk_gallon`, `us_quart`, `us_pint`, `us_cup`, `us_tablespoon`, `us_teaspoon`, `fluid_ounce`

### Speed
`meter_per_second`, `kilometer_per_hour`, `mile_per_hour`, `foot_per_second`, `knot`, `mach`

### Time
`nanosecond`, `microsecond`, `millisecond`, `second`, `minute`, `hour`, `day`, `week`, `month`, `year`, `decade`, `century`

### Data Storage
`bit`, `byte`, `kilobyte`, `megabyte`, `gigabyte`, `terabyte`, `petabyte` *(and `_si` variants)*

### Currency (static mock rates, USD base)
`usd`, `eur`, `gbp`, `inr`, `jpy`, `cad`, `aud`, `chf`, `cny`, `sgd`, `aed`, `mxn`, `brl`, `krw`, `rub`
