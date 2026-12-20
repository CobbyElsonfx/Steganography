# Trainova API Documentation

## Overview

The Trainova API is a RESTful service built with Node.js, Express, and PostgreSQL that provides educational content management, user authentication, and administrative features.

## Base URL

```
Production: https://api.trainova.com
Development: http://localhost:3001
```

## Authentication

All API endpoints require authentication using JWT tokens, except for public endpoints like login and registration.

### Headers

```
Authorization: Bearer <your_jwt_token>
Content-Type: application/json
```

## Endpoints

### Authentication

#### POST /api/auth/register
Register a new user account.

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securepassword123",
  "role": "user"
}
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user",
    "created_at": "2024-01-01T00:00:00.000Z"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

#### POST /api/auth/login
Authenticate user and receive JWT token.

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "securepassword123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

#### POST /api/auth/logout
Logout user (invalidate token).

**Response:**
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

### User Management

#### GET /api/users/profile
Get current user's profile.

**Response:**
```json
{
  "success": true,
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user",
    "avatar": "https://example.com/avatar.jpg",
    "created_at": "2024-01-01T00:00:00.000Z"
  }
}
```

#### PUT /api/users/profile
Update user profile.

**Request Body:**
```json
{
  "name": "John Updated",
  "avatar": "https://example.com/new-avatar.jpg"
}
```

### Blog Management

#### GET /api/blogs
Get all published blogs with pagination.

**Query Parameters:**
- `page` (number): Page number (default: 1)
- `limit` (number): Items per page (default: 10)
- `category` (string): Filter by category
- `search` (string): Search in title and content

**Response:**
```json
{
  "success": true,
  "blogs": [
    {
      "id": 1,
      "title": "Educational Technology Trends",
      "content": "Content here...",
      "author": {
        "id": 1,
        "name": "John Doe"
      },
      "category": "Technology",
      "created_at": "2024-01-01T00:00:00.000Z"
    }
  ],
  "total": 100,
  "page": 1,
  "totalPages": 10
}
```

#### POST /api/blogs
Create a new blog post (requires authentication).

**Request Body:**
```json
{
  "title": "New Blog Post",
  "content": "Blog content here...",
  "category": "Education",
  "tags": ["technology", "learning"]
}
```

#### GET /api/blogs/:id
Get a specific blog by ID.

**Response:**
```json
{
  "success": true,
  "blog": {
    "id": 1,
    "title": "Blog Title",
    "content": "Blog content...",
    "author": {
      "id": 1,
      "name": "John Doe"
    },
    "category": "Education",
    "views": 150,
    "created_at": "2024-01-01T00:00:00.000Z"
  }
}
```

### Quiz Management

#### GET /api/quizzes
Get all available quizzes.

**Query Parameters:**
- `category` (string): Filter by category
- `level` (string): Filter by difficulty level

**Response:**
```json
{
  "success": true,
  "quizzes": [
    {
      "id": 1,
      "title": "JavaScript Basics",
      "description": "Test your JavaScript knowledge",
      "category": "Programming",
      "level": "Beginner",
      "question_count": 10,
      "time_limit": 30
    }
  ]
}
```

#### GET /api/quizzes/:id
Get quiz details and questions.

**Response:**
```json
{
  "success": true,
  "quiz": {
    "id": 1,
    "title": "JavaScript Basics",
    "description": "Test your JavaScript knowledge",
    "questions": [
      {
        "id": 1,
        "question_text": "What is JavaScript?",
        "question_type": "multiple_choice",
        "options": [
          {"id": 1, "text": "A programming language", "is_correct": true},
          {"id": 2, "text": "A markup language", "is_correct": false}
        ],
        "points": 1
      }
    ]
  }
}
```

#### POST /api/quizzes/:id/submit
Submit quiz answers.

**Request Body:**
```json
{
  "answers": [
    {"question_id": 1, "selected_option_id": 1},
    {"question_id": 2, "selected_option_id": 3}
  ]
}
```

**Response:**
```json
{
  "success": true,
  "score": 85,
  "total_questions": 10,
  "correct_answers": 8,
  "time_taken": 1200,
  "passed": true
}
```

### Project Management

#### GET /api/projects
Get all projects.

**Query Parameters:**
- `category` (string): Filter by category
- `status` (string): Filter by status (draft, published, archived)

**Response:**
```json
{
  "success": true,
  "projects": [
    {
      "id": 1,
      "title": "Educational App",
      "description": "A mobile app for learning",
      "author": {
        "id": 1,
        "name": "John Doe"
      },
      "category": "Technology",
      "status": "published",
      "downloads": 150,
      "created_at": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

#### POST /api/projects
Create a new project.

**Request Body:**
```json
{
  "title": "New Project",
  "description": "Project description",
  "category": "Technology",
  "files": ["file1.pdf", "file2.zip"],
  "tags": ["education", "technology"]
}
```

### Admin Endpoints

#### GET /api/admin/stats
Get platform statistics (admin only).

**Response:**
```json
{
  "success": true,
  "stats": {
    "totalUsers": 1250,
    "totalBlogs": 89,
    "totalQuizzes": 45,
    "totalProjects": 67,
    "pendingBlogs": 5,
    "pendingProjects": 3,
    "pendingComments": 12
  }
}
```

#### GET /api/admin/users
Get all users with pagination (admin only).

**Query Parameters:**
- `page` (number): Page number
- `limit` (number): Items per page
- `role` (string): Filter by role
- `status` (string): Filter by status

#### PATCH /api/admin/users/:id/role
Update user role (admin only).

**Request Body:**
```json
{
  "role": "moderator"
}
```

#### PATCH /api/admin/users/:id/status
Update user status (admin only).

**Request Body:**
```json
{
  "status": "suspended"
}
```

#### GET /api/admin/analytics
Get analytics data (admin only).

**Query Parameters:**
- `range` (string): Time range (7d, 30d, 90d, 1y)

**Response:**
```json
{
  "success": true,
  "analytics": {
    "overview": {
      "totalUsers": 1250,
      "totalBlogs": 89,
      "totalQuizzes": 45,
      "totalProjects": 67
    },
    "userGrowth": [
      {"date": "2024-01-01", "users": 100},
      {"date": "2024-01-02", "users": 105}
    ]
  }
}
```

### File Upload

#### POST /api/upload
Upload files to Cloudinary (requires authentication).

**Request Body:**
```
FormData with file and folder parameters
```

**Response:**
```json
{
  "success": true,
  "file": {
    "url": "https://res.cloudinary.com/example/image/upload/v123/file.jpg",
    "public_id": "trainova/file",
    "format": "jpg",
    "size": 1024000
  }
}
```

### Email Notifications

#### POST /api/admin/notifications/test
Send test email (admin only).

**Request Body:**
```json
{
  "email": "test@example.com"
}
```

#### POST /api/admin/notifications/bulk
Send bulk notifications (admin only).

**Request Body:**
```json
{
  "type": "maintenance",
  "recipients": "all"
}
```

## Error Responses

All endpoints return consistent error responses:

```json
{
  "success": false,
  "error": "Error message",
  "code": "ERROR_CODE"
}
```

### Common Error Codes

- `UNAUTHORIZED`: Invalid or missing authentication token
- `FORBIDDEN`: Insufficient permissions
- `NOT_FOUND`: Resource not found
- `VALIDATION_ERROR`: Invalid request data
- `INTERNAL_ERROR`: Server error

## Rate Limiting

API requests are rate-limited to prevent abuse:
- 100 requests per minute for authenticated users
- 20 requests per minute for unauthenticated users

## Data Models

### User
```json
{
  "id": 1,
  "name": "John Doe",
  "email": "john@example.com",
  "password": "hashed_password",
  "role": "user",
  "status": "active",
  "avatar": "https://example.com/avatar.jpg",
  "email_verified": true,
  "created_at": "2024-01-01T00:00:00.000Z",
  "updated_at": "2024-01-01T00:00:00.000Z"
}
```

### Blog
```json
{
  "id": 1,
  "title": "Blog Title",
  "content": "Blog content...",
  "author_id": 1,
  "category": "Education",
  "status": "published",
  "views": 150,
  "tags": ["education", "technology"],
  "created_at": "2024-01-01T00:00:00.000Z",
  "updated_at": "2024-01-01T00:00:00.000Z"
}
```

### Quiz
```json
{
  "id": 1,
  "title": "Quiz Title",
  "description": "Quiz description",
  "category": "Education",
  "level": "Beginner",
  "time_limit": 30,
  "passing_score": 70,
  "is_active": true,
  "created_at": "2024-01-01T00:00:00.000Z"
}
```

### Project
```json
{
  "id": 1,
  "title": "Project Title",
  "description": "Project description",
  "author_id": 1,
  "category": "Technology",
  "status": "published",
  "files": ["file1.pdf", "file2.zip"],
  "downloads": 150,
  "tags": ["education", "technology"],
  "created_at": "2024-01-01T00:00:00.000Z"
}
```

## WebSocket Events

For real-time features, the API supports WebSocket connections:

### Connection
```
ws://localhost:3001/ws
```

### Events

#### User Activity
```json
{
  "type": "user_activity",
  "data": {
    "user_id": 1,
    "action": "login",
    "timestamp": "2024-01-01T00:00:00.000Z"
  }
}
```

#### New Content
```json
{
  "type": "new_content",
  "data": {
    "type": "blog",
    "id": 1,
    "title": "New Blog Post",
    "author": "John Doe"
  }
}
```

## Environment Variables

Required environment variables:

```env
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/trainova

# JWT
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRES_IN=7d

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Email
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_email_password

# Server
PORT=3001
NODE_ENV=development
```

## Testing

Run API tests:

```bash
npm test
```

Run specific test suite:

```bash
npm test -- --grep "Authentication"
```

## Deployment

### Production Checklist

1. Set `NODE_ENV=production`
2. Configure production database
3. Set up SSL certificates
4. Configure reverse proxy (nginx)
5. Set up monitoring and logging
6. Configure backup strategy
7. Set up CI/CD pipeline

### Docker Deployment

```bash
# Build image
docker build -t trainova-api .

# Run container
docker run -p 3001:3001 trainova-api
```

## Support

For API support and questions:
- Email: api-support@trainova.com
- Documentation: https://docs.trainova.com
- GitHub Issues: https://github.com/trainova/api/issues
