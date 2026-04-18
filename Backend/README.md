# Saylani Final Hackathon Backend

## Overview

Yeh backend Node.js/Express par hai, MongoDB use karta hai, aur user/admin authentication ke liye direct signup + JWT-based login provide karta hai.

## Core APIs

### 1. Welcome

- **GET /test**
  - Response: `{ "status": true, "message": "Welcome Node.js" }`

### 2. User Signup

- **POST /api/auth/signup**
  - Body: `{ "name": "Ali User", "email": "user@example.com", "password": "User@123" }`
  - Role: `both` by default unless role body mein bheja jaye
  - Response: user account create hota hai

### 3. Admin Signup

- **POST /api/auth/admin/signup**
  - Body: `{ "name": "Ali Admin", "email": "admin@example.com", "password": "Admin@123" }`
  - Role: `admin`
  - Response: admin account create hota hai

### 4. Login

- **POST /api/auth/login**
  - Body: `{ "email": "user@example.com", "password": "User@123" }`
  - Response: JWT token + user info flow

### 5. Get My Profile

- **GET /api/auth/me**
  - Header: `Authorization: Bearer <token>`
  - Response: `{ success: true, user: { ... } }`

## Roles

- `user`
- `admin`
- `need_help`
- `can_help`
- `both`

## Notes

- Sari active auth API details Postman collection mein bhi milengi: `postman/saylani-backend-apis.postman_collection.json`
- OTP aur email verification flow repo se remove kar diya gaya hai.

## Quick Start

```bash
npm install
npm run dev
```

## Author

Saylani Hackathon Team
