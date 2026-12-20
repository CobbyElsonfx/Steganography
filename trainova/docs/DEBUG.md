# Trainova API Debug Guide

This document contains debugging commands and expected responses for the Trainova API endpoints.

## Prerequisites

1. **Backend running**: `http://localhost:5000`
2. **Frontend running**: `http://localhost:3000`
3. **Valid JWT token** from Supabase Auth

## Health Check

```bash
curl http://localhost:5000/api/health
```

**Expected Response:**
```json
{
  "status": "OK",
  "message": "Trainova API is running",
  "services": {
    "supabase": "connected",
    "redis": "connected",
    "cloudinary": "configured"
  }
}
```

## Authentication

### Get JWT Token
```bash
# Login to get token (replace with actual credentials)
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "admin@example.com", "password": "password123"}'
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "user": { "id": "uuid", "email": "admin@example.com", "role": "admin" },
    "session": { "access_token": "jwt_token_here" }
  }
}
```

## User Endpoints

### Get User Stats
```bash
curl -X GET http://localhost:5000/api/users/UUID_HERE/stats \
  -H "Authorization: Bearer JWT_TOKEN_HERE"
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "stats": {
      "quizzesTaken": 5,
      "avgQuizScore": 85,
      "bestQuizScore": 95,
      "projectsDownloaded": 12,
      "publishedBlogs": 3,
      "approvedComments": 8
    }
  }
}
```

### Get Recent Quizzes
```bash
curl -X GET http://localhost:5000/api/quizzes/user/recent \
  -H "Authorization: Bearer JWT_TOKEN_HERE"
```

**Expected Response:**
```json
[
  {
    "id": "uuid",
    "score": 85,
    "total_questions": 20,
    "correct_answers": 17,
    "time_taken": 1200,
    "started_at": "2024-01-01T10:00:00Z",
    "completed_at": "2024-01-01T10:20:00Z",
    "quizzes": {
      "id": "uuid",
      "title": "Math Quiz",
      "category": "Mathematics",
      "level": "Intermediate"
    }
  }
]
```

### Get Recent Projects
```bash
curl -X GET http://localhost:5000/api/projects/user/recent \
  -H "Authorization: Bearer JWT_TOKEN_HERE"
```

**Expected Response:**
```json
[
  {
    "id": "uuid",
    "title": "Project Title",
    "description": "Project description",
    "subject": "Mathematics",
    "institution": "University of Ghana",
    "level": "SHS",
    "status": "approved",
    "created_at": "2024-01-01T10:00:00Z"
  }
]
```

## Admin Endpoints

### Get Admin Dashboard
```bash
curl -X GET http://localhost:5000/api/admin/dashboard \
  -H "Authorization: Bearer ADMIN_JWT_TOKEN_HERE"
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "stats": {
      "totalUsers": 1250,
      "totalBlogs": 89,
      "totalQuizzes": 45,
      "totalProjects": 320,
      "totalComments": 156,
      "pendingModeration": {
        "blogs": 5,
        "projects": 12,
        "comments": 8
      },
      "recentActivity": {
        "newUsers": 25,
        "newBlogs": 3,
        "newQuizzes": 2
      }
    }
  }
}
```

## Comments Endpoints

### Post Comment
```bash
curl -X POST http://localhost:5000/api/comments/blog/BLOG_UUID_HERE \
  -H "Authorization: Bearer JWT_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{"content": "Great article!", "parent_id": null}'
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "message": "Comment added successfully",
    "comment": {
      "id": "uuid",
      "content": "Great article!",
      "user_id": "user_uuid",
      "blog_id": "blog_uuid",
      "parent_id": null,
      "is_approved": true,
      "created_at": "2024-01-01T10:00:00Z",
      "profiles": {
        "id": "user_uuid",
        "username": "username",
        "first_name": "John",
        "last_name": "Doe"
      }
    }
  }
}
```

### Get Comments
```bash
curl -X GET http://localhost:5000/api/comments/blog/BLOG_UUID_HERE
```

**Expected Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "content": "Great article!",
      "user_id": "user_uuid",
      "blog_id": "blog_uuid",
      "parent_id": null,
      "is_approved": true,
      "created_at": "2024-01-01T10:00:00Z",
      "profiles": {
        "id": "user_uuid",
        "username": "username",
        "first_name": "John",
        "last_name": "Doe"
      },
      "replies": []
    }
  ]
}
```

## Error Responses

### 401 Unauthorized
```json
{
  "success": false,
  "error": "Access token required"
}
```

### 403 Forbidden
```json
{
  "success": false,
  "error": "Access denied"
}
```

### 404 Not Found
```json
{
  "success": false,
  "error": "Route not found"
}
```

### 500 Internal Server Error
```json
{
  "success": false,
  "error": "Internal server error"
}
```

## Testing Checklist

- [ ] Backend server running on port 5000
- [ ] Health check endpoint responds 200
- [ ] Authentication endpoints work
- [ ] User stats endpoint responds with data
- [ ] Recent quizzes endpoint responds with array
- [ ] Recent projects endpoint responds with array
- [ ] Admin dashboard endpoint responds with stats
- [ ] Comment posting works
- [ ] Comment retrieval works
- [ ] All endpoints return consistent response format

## Troubleshooting

### Common Issues

1. **404 Errors**: Check if backend routes are properly mounted
2. **Database Errors**: Verify Supabase connection and credentials
3. **Auth Errors**: Ensure JWT token is valid and not expired
4. **CORS Errors**: Check if frontend origin is allowed in backend CORS config

### Environment Variables

Ensure these are set in your backend `.env`:
```bash
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
PORT=5000
```

### Frontend Configuration

Ensure your frontend `.env.local` has:
```bash
NEXT_PUBLIC_API_URL=http://localhost:5000
```
