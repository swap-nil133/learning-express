# EventHive API

EventHive is a backend API for a small event and ticket booking platform. Users can register and log in, organizers can manage their own events, and users can book tickets and manage their bookings.

## Features

- User registration and login with JWT authentication.
- Two user roles: `attendee` and `organizer`.
- Organizers can create, update and delete their own events.
- Public event listing, search and event details.
- Ticket booking with available-seat checking and total-price calculation.
- Users can view and cancel their own bookings.
- Centralized error handling and parameterized PostgreSQL queries.

## Technology

- Node.js (22.x or 24.x)
- TypeScript
- Express 5
- PostgreSQL with the `pg` package
- bcrypt for password hashing
- jsonwebtoken for JWT authentication
- dotenv for environment variables

The project uses raw parameterized SQL queries with PostgreSQL. It does not use an ORM.

## Project structure

```text
src/
├── README.md
├── tsconfig.json
├── package.json
├── app.ts
├── server.ts
├── config/
│   ├── db.ts
│   └── env.ts
├── middleware/
│   ├── auth.middleware.ts
│   └── error.middleware.ts
├── utils/
│   ├── appError.ts
│   └── sendResponse.ts
├── types/
│   ├── index.ts
│   
└── modules/
    ├── auth/
    │   ├── auth.route.ts
    │   ├── auth.controller.ts
    │   └── auth.service.ts
    ├── event/
    │   ├── event.route.ts
    │   ├── event.controller.ts
    │   └── event.service.ts
    └── booking/
        ├── booking.route.ts
        ├── booking.controller.ts
        └── booking.service.ts
```

## Setup

### 1. Clone the repository

```bash
git clone https://github.com/swap-nil133/learning-express.git
```

### 2. Install dependencies

```bash
npm install
```

### 3. Create the database

Create a PostgreSQL database and copy its connection string. The database connection is configured through `DATABASE_URL`.

### 4. Configure environment variables

Copy `.env.example` to `.env` in the project root, then add your own database URL and JWT secret:

```bash
cp .env.example .env
```

```env
PORT=8000
DATABASE_URL=postgresql://USER:PASSWORD@HOST:5432/DATABASE_NAME(Use your own database connection string)
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d
``` 

### 5. Run the project

```bash
npm run dev
```

The API base URL in local development is:

```text
http://localhost:8000/api/v1
```

Change the port in the URL if a different `PORT` is set in `.env`.

## Database tables

The database contains three main tables.

### `users`

| Column | Description |
|---|---|
| `id` | Primary key |
| `name` | User's name |
| `email` | Unique login email |
| `password` | Hashed password |
| `role` | `attendee` or `organizer`; defaults to `attendee` |
| `created_at` | Account creation time |
| `updated_at` | Last update time |

### `events`

| Column | Description |
|---|---|
| `id` | Primary key |
| `title` | Event title |
| `description` | Event description |
| `category` | Event category |
| `date` | Event date and time |
| `location` | Event location |
| `total_seats` | Total ticket capacity; must be greater than 0 |
| `available_seats` | Seats still available; cannot be negative or exceed `total_seats` |
| `price` | Price per ticket; must be 0 or greater |
| `organizer_id` | User ID of the organizer who created the event |
| `created_at` | Creation time |
| `updated_at` | Last update time |

### `bookings`

| Column | Description |
|---|---|
| `id` | Primary key |
| `event_id` | Booked event ID |
| `attendee_id` | User ID who made the booking |
| `tickets_booked` | Number of tickets; must be greater than 0 |
| `total_price` | Tickets multiplied by the event's ticket price at booking time |
| `status` | `confirmed` or `cancelled`; defaults to `confirmed` |
| `created_at` | Booking time |
| `updated_at` | Last update time |

## Authentication

After a successful login, the API returns a JWT. The token payload contains the user's `id` and `role`.

Send the token in the `Authorization` header for protected endpoints. Both formats are accepted:

```http
Authorization: Bearer <JWT_TOKEN>
```
or

```http
Authorization: <JWT_TOKEN>
```

Access rules:

- Public endpoints do not require a token.
- Event creation, update and deletion require an `organizer` token.
- An organizer can update or delete only events they created.
- An attendee or organizer can book tickets, but an organizer cannot book their own event.
- A user can see and cancel only their own bookings.

## API endpoints

All endpoints use the `/api/v1` base path. Request bodies use JSON.

### 1. Register a user

**POST** `/api/v1/auth/signup`  
**Access:** Public

Request body:

```json
{
  "name": "Sarah Connor",
  "email": "sarah@eventhive.com",
  "password": "securePassword123",
  "role": "organizer"
}
```

`role` is optional. If it is not sent, the new user gets the `attendee` role. Accepted values are `attendee` and `organizer`.

Success response — **201 Created**:

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": 1,
    "name": "Sarah Connor",
    "email": "sarah@eventhive.com",
    "role": "organizer",
    "created_at": "2026-11-15T09:00:00.000Z",
    "updated_at": "2026-11-15T09:00:00.000Z"
  }
}
```

Possible errors: `400` validation error, `409` email already registered.

### 2. Log in

**POST** `/api/v1/auth/login`  
**Access:** Public

Request body:

```json
{
  "email": "sarah@eventhive.com",
  "password": "securePassword123"
}
```

Success response — **200 OK**:

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "<JWT_TOKEN>",
    "user": {
      "id": 1,
      "name": "Sarah Connor",
      "email": "sarah@eventhive.com",
      "role": "organizer"
    }
  }
}
```

Possible errors: `400` validation error, `401` invalid email or password. The same login error message is used for an unknown email and a wrong password.

### 3. Create an event

**POST** `/api/v1/events`  
**Access:** Protected; `organizer` only

Header: `Authorization: Bearer <JWT_TOKEN>` (the token may also be sent without `Bearer`).

Request body:

```json
{
  "title": "TypeScript Advanced Architecture",
  "description": "Deep dive into TypeScript patterns and modular design.",
  "category": "tech",
  "date": "2027-01-15T10:00:00.000Z",
  "location": "Dhaka Tech Hub",
  "total_seats": 50,
  "price": 1500.00
}
```

The `organizer_id` is taken from the authenticated user's token, not from the request body. `available_seats` is initialized to `total_seats`.

Success response — **201 Created**:

```json
{
  "success": true,
  "message": "Event created successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Advanced Architecture",
    "description": "Deep dive into TypeScript patterns and modular design.",
    "category": "tech",
    "date": "2027-01-15T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 50,
    "available_seats": 50,
    "price": "1500.00",
    "organizer_id": 1,
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T10:30:00.000Z"
  }
}
```

Possible errors: `400` validation error, `401` missing or invalid token, `403` caller is not an organizer.

### 4. Get all events 

**GET** `/api/v1/events`  
**Access:** Public

Success response — **200 OK**:

```json
{
  "success": true,
  "message": "Events retrieved successfully",
  "data": [
    {
      "id": 1,
      "title": "TypeScript Advanced Architecture",
      "description": "Deep dive into TypeScript patterns and modular design.",
      "category": "tech",
      "date": "2027-01-15T10:00:00.000Z",
      "location": "Dhaka Tech Hub",
      "total_seats": 50,
      "available_seats": 50,
      "price": "1500.00",
      "organizer_id": 1,
      "created_at": "2026-11-15T10:30:00.000Z",
      "updated_at": "2026-11-15T10:30:00.000Z"
    }
  ]
}
```

If there are no events, the endpoint returns `200 OK` with `"data": []`.

### 5. Get one event

**GET** `/api/v1/events/:id`  
**Access:** Public

Example:

```text
GET /api/v1/events/1
```

Success response — **200 OK**:

```json
{
  "success": true,
  "message": "Event retrieved successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Advanced Architecture",
    "description": "Deep dive into TypeScript patterns and modular design.",
    "category": "tech",
    "date": "2027-01-15T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 50,
    "available_seats": 50,
    "price": "1500.00",
    "organizer_id": 1,
    "organizer": {
      "id": 1,
      "name": "Sarah Connor",
      "email": "sarah@eventhive.com"
    },
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T10:30:00.000Z"
  }
}
```

Possible errors: `400` invalid ID, `404` event not found.

### 6. Update an event

**PATCH** `/api/v1/events/:id`  
**Access:** Protected; the organizer who created the event only

Header: `Authorization: Bearer <JWT_TOKEN>` (the token may also be sent without `Bearer`).

Send only the fields that need to change. At least one allowed field is required. Updatable fields are `title`, `description`, `category`, `date`, `location`, `total_seats` and `price`.

Example request body:

```json
{
  "title": "TypeScript Masterclass",
  "total_seats": 60
}
```

When `total_seats` changes, the API counts confirmed tickets already sold and sets `available_seats` to `new_total_seats - confirmed_tickets_sold`. If the new total is lower than the number of confirmed tickets, the update is rejected. If `total_seats` is not sent, `available_seats` stays unchanged. A price update affects future bookings only; existing bookings keep their original `total_price`.

Success response — **200 OK**:

```json
{
  "success": true,
  "message": "Event updated successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Masterclass",
    "description": "Deep dive into TypeScript patterns and modular design.",
    "category": "tech",
    "date": "2027-01-15T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 60,
    "available_seats": 60,
    "price": "1500.00",
    "organizer_id": 1,
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T11:00:00.000Z"
  }
}
```

Possible errors: `400` validation error, empty body or total seats below tickets sold; `401` missing or invalid token; `403` caller is not the event owner; `404` event not found.

### 7. Delete an event

**DELETE** `/api/v1/events/:id`  
**Access:** Protected; the organizer who created the event only

Header: `Authorization: Bearer <JWT_TOKEN>` (the token may also be sent without `Bearer`).

An event cannot be deleted while it has any `confirmed` bookings. If it has no confirmed bookings, it can be deleted. Remaining cancelled bookings are removed with the event.

Success response — **200 OK**:

```json
{
  "success": true,
  "message": "Event deleted successfully",
  "data": null
}
```

Possible errors: `400` event has confirmed bookings; `401` missing or invalid token; `403` caller is not the event owner; `404` event not found.

### 8. Book event tickets

**POST** `/api/v1/bookings`  
**Access:** Protected; `attendee` or `organizer`

Header: `Authorization: Bearer <JWT_TOKEN>` (the token may also be sent without `Bearer`).

Request body:

```json
{
  "event_id": 1,
  "tickets_booked": 2
}
```

The event must exist, its date must not have passed, and enough seats must be available. An organizer cannot book their own event. The total price is calculated from the event's current ticket price and the number of tickets. Available seats are reduced after a successful booking.

Success response — **201 Created**:

```json
{
  "success": true,
  "message": "Tickets booked successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "3000.00",
    "status": "confirmed",
    "created_at": "2026-11-15T11:15:00.000Z",
    "updated_at": "2026-11-15T11:15:00.000Z"
  }
}
```

Possible errors: `400` invalid input, insufficient seats or event date has passed; `401` missing or invalid token; `403` organizer is booking their own event; `404` event not found.

### 9. Get the logged-in user's bookings

**GET** `/api/v1/bookings`  
**Access:** Protected; any authenticated user

Header: `Authorization: Bearer <JWT_TOKEN>` (the token may also be sent without `Bearer`).

No request body is needed. The response includes only bookings belonging to the logged-in user, newest first. Each booking contains its event's `id`, `title`, `date` and `location`.

Success response — **200 OK**:

```json
{
  "success": true,
  "message": "Bookings retrieved successfully",
  "data": [
    {
      "id": 1,
      "event": {
        "id": 1,
        "title": "TypeScript Masterclass",
        "date": "2027-01-15T10:00:00.000Z",
        "location": "Dhaka Tech Hub"
      },
      "tickets_booked": 2,
      "total_price": "3000.00",
      "status": "confirmed",
      "created_at": "2026-11-15T11:15:00.000Z"
    }
  ]
}
```

If the user has no bookings, the endpoint returns `200 OK` with `"data": []`. Possible error: `401` missing or invalid token.

### 10. Cancel a booking

**PATCH** `/api/v1/bookings/:id/cancel`  
**Access:** Protected; the user who owns the booking only

Header: `Authorization: Bearer <JWT_TOKEN>` (the token may also be sent without `Bearer`).

No request body is needed. The booking must belong to the logged-in user, must not already be cancelled, and its event must not have started. On cancellation, the booking status becomes `cancelled` and the tickets are added back to the event's available seats.

Success response — **200 OK**:

```json
{
  "success": true,
  "message": "Booking cancelled successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "3000.00",
    "status": "cancelled",
    "created_at": "2026-11-15T11:15:00.000Z",
    "updated_at": "2026-11-15T12:00:00.000Z"
  }
}
```

Possible errors: `400` invalid ID or event has already started; `401` missing or invalid token; `403` booking belongs to another user; `404` booking not found; `409` booking is already cancelled.

## Error response format

Validation errors use this structure:

```json
{
  "success": false,
  "message": "Validation Error",
  "errors": [
    {
      "field": "tickets_booked",
      "message": "Must be at least 1"
    }
  ]
}
```
Business-rule errors return `success: false` and a message describing the problem. The API does not expose stack traces or raw SQL errors in responses.

## Deployment

- **API URL:** https://assignment-2-seven-sandy.vercel.app
- **Repository:**  https://github.com/swap-nil133/learning-express


## Interview video

**Video link:** https://drive.google.com/drive/folders/15BBXecMCC3XZ_eMYl9yg_M50nhvDmz0M?usp=sharing



