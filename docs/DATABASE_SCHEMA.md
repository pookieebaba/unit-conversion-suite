# Database Schema — Unit Conversion Suite

## Database: MongoDB (`unit_conversion_suite`)

---

## Collection: `users`

```
{
  _id          : ObjectId          // Auto-generated unique ID
  name         : String            // Display name (2–50 chars)
  email        : String            // Unique, lowercase
  password     : String            // bcrypt hash (not returned in queries)
  role         : "user" | "admin"  // Default: "user"
  avatar       : String            // Optional URL
  preferredTheme: "light" | "dark" // Default: "light"
  isActive     : Boolean           // Default: true; false = banned
  lastLogin    : Date              // Updated on each login
  createdAt    : Date              // Auto (timestamps)
  updatedAt    : Date              // Auto (timestamps)
}
```

**Indexes:**
- `email`: unique

---

## Collection: `histories`

```
{
  _id         : ObjectId   // Auto-generated
  user        : ObjectId   // Ref → users._id
  category    : String     // e.g. "length", "temperature"
  fromUnit    : String     // e.g. "kilometer"
  toUnit      : String     // e.g. "mile"
  inputValue  : Number     // The value user entered
  outputValue : Number     // The calculated result
  formula     : String     // Human-readable: "100 km = 62.14 mi"
  createdAt   : Date       // When the conversion was performed
  updatedAt   : Date
}
```

**Indexes:**
- `{ user: 1, createdAt: -1 }`: for fast per-user history queries

---

## Collection: `favorites`

```
{
  _id      : ObjectId  // Auto-generated
  user     : ObjectId  // Ref → users._id
  label    : String    // User-defined name (e.g. "km to miles")
  category : String    // e.g. "length"
  fromUnit : String    // e.g. "kilometer"
  toUnit   : String    // e.g. "mile"
  createdAt: Date
  updatedAt: Date
}
```

**Indexes:**
- `{ user, category, fromUnit, toUnit }`: unique (prevents duplicate favorites)

---

## Relationships

```
User (1) ──── (many) History
User (1) ──── (many) Favorites
```

---

## Example Documents

### User
```json
{
  "_id": "65a1b2c3d4e5f6a7b8c9d0e1",
  "name": "Shubham Sood",
  "email": "shubham@example.com",
  "password": "$2a$12$hashedpassword...",
  "role": "user",
  "preferredTheme": "dark",
  "isActive": true,
  "lastLogin": "2024-01-15T10:30:00.000Z",
  "createdAt": "2024-01-01T00:00:00.000Z"
}
```

### History
```json
{
  "_id": "65a1b2c3d4e5f6a7b8c9d0e2",
  "user": "65a1b2c3d4e5f6a7b8c9d0e1",
  "category": "temperature",
  "fromUnit": "celsius",
  "toUnit": "fahrenheit",
  "inputValue": 100,
  "outputValue": 212,
  "formula": "100 celsius = 212 fahrenheit",
  "createdAt": "2024-01-15T10:35:00.000Z"
}
```

### Favorite
```json
{
  "_id": "65a1b2c3d4e5f6a7b8c9d0e3",
  "user": "65a1b2c3d4e5f6a7b8c9d0e1",
  "label": "°C to °F",
  "category": "temperature",
  "fromUnit": "celsius",
  "toUnit": "fahrenheit",
  "createdAt": "2024-01-15T10:36:00.000Z"
}
```
