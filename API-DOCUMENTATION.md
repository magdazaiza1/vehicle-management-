# Vehicle Management System - API Documentation

## Base URL
```
http://localhost:5001
```

## Interactive Documentation
Access the interactive Swagger UI documentation at:
```
http://localhost:5001/api-docs
```

Download the OpenAPI specification:
```
http://localhost:5001/api-docs/swagger.json
```

---

## API Endpoints

### Health Check

#### GET `/health`
Check if the API is running and healthy.

**Response:**
```json
{
  "success": true,
  "message": "Vehicle Management API is running",
  "timestamp": "2025-10-26T10:00:00.000Z",
  "environment": "development"
}
```

---

### Root Endpoint

#### GET `/`
Get API information and available endpoints.

**Response:**
```json
{
  "success": true,
  "message": "Vehicle Management API",
  "version": "1.0.0",
  "endpoints": {
    "health": "/health",
    "vehicles": "/api/vehicles",
    "stats": "/api/vehicles/stats",
    "docs": "/api-docs"
  }
}
```

---

## Vehicle Endpoints

### 1. Get All Vehicles

#### GET `/api/vehicles`
Retrieve a list of all vehicles with optional filtering.

**Query Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `status` | string | No | Filter by vehicle status: `AVAILABLE`, `IN_USE`, `MAINTENANCE` |
| `search` | string | No | Search vehicles by license plate (partial match) |

**Example Requests:**
```bash
# Get all vehicles
curl http://localhost:5001/api/vehicles

# Filter by status
curl http://localhost:5001/api/vehicles?status=AVAILABLE

# Search by license plate
curl http://localhost:5001/api/vehicles?search=ABC

# Combined filters
curl http://localhost:5001/api/vehicles?status=MAINTENANCE&search=XYZ
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "data": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "licensePlate": "ABC-123",
      "status": "AVAILABLE",
      "createdAt": "2025-10-26T10:00:00.000Z"
    },
    {
      "id": "550e8400-e29b-41d4-a716-446655440001",
      "licensePlate": "XYZ-789",
      "status": "IN_USE",
      "createdAt": "2025-10-26T11:00:00.000Z"
    }
  ]
}
```

**Error Response (500 Internal Server Error):**
```json
{
  "success": false,
  "error": {
    "message": "Internal server error"
  }
}
```

---

### 2. Get Vehicle by ID

#### GET `/api/vehicles/:id`
Retrieve a specific vehicle by its unique ID.

**Path Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `id` | UUID | Yes | Unique vehicle identifier |

**Example Request:**
```bash
curl http://localhost:5001/api/vehicles/550e8400-e29b-41d4-a716-446655440000
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "licensePlate": "ABC-123",
    "status": "AVAILABLE",
    "createdAt": "2025-10-26T10:00:00.000Z"
  }
}
```

**Error Responses:**

**404 Not Found:**
```json
{
  "success": false,
  "error": {
    "message": "Vehicle not found"
  }
}
```

**400 Bad Request:**
```json
{
  "success": false,
  "error": {
    "message": "Vehicle ID is required"
  }
}
```

---

### 3. Create Vehicle

#### POST `/api/vehicles`
Create a new vehicle in the system.

**Request Body:**
```json
{
  "licensePlate": "ABC-123"
}
```

**Validation Rules:**
- License plate must follow the format: `ABC-123` (3 uppercase letters, hyphen, 3 digits)
- License plate must be unique

**Example Request:**
```bash
curl -X POST http://localhost:5001/api/vehicles \
  -H "Content-Type: application/json" \
  -d '{
    "licensePlate": "ABC-123"
  }'
```

**Success Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "licensePlate": "ABC-123",
    "status": "AVAILABLE",
    "createdAt": "2025-10-26T10:00:00.000Z"
  }
}
```

**Error Responses:**

**400 Bad Request (Validation Error):**
```json
{
  "success": false,
  "error": {
    "message": "Validation failed: License plate must be in format ABC-123"
  }
}
```

**400 Bad Request (Duplicate):**
```json
{
  "success": false,
  "error": {
    "message": "Vehicle with license plate ABC-123 already exists"
  }
}
```

---

### 4. Create Bulk Vehicles

#### POST `/api/vehicles/bulk`
Create multiple vehicles at once (useful for testing/seeding).

**Request Body:**
```json
{
  "count": 1000
}
```

**Validation Rules:**
- `count` must be between 1 and 10,000
- Maximum 10,000 vehicles can be created at once

**Example Request:**
```bash
curl -X POST http://localhost:5001/api/vehicles/bulk \
  -H "Content-Type: application/json" \
  -d '{
    "count": 1000
  }'
```

**Success Response (201 Created):**
```json
{
  "success": true,
  "message": "Successfully created 1000 vehicles",
  "count": 1000
}
```

**Error Response (400 Bad Request):**
```json
{
  "success": false,
  "error": {
    "message": "Maximum 10,000 vehicles can be created at once"
  }
}
```

**Note:** This endpoint automatically generates:
- Unique license plates in the correct format
- Random statuses with realistic distribution (70% AVAILABLE, 25% IN_USE, 5% MAINTENANCE)
- Respects the 5% maintenance capacity limit

---

### 5. Update Vehicle Status

#### PUT `/api/vehicles/:id`
Update the status of an existing vehicle.

**Path Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `id` | UUID | Yes | Unique vehicle identifier |

**Request Body:**
```json
{
  "status": "IN_USE"
}
```

**Allowed Status Values:**
- `AVAILABLE` - Vehicle is available for use
- `IN_USE` - Vehicle is currently in use
- `MAINTENANCE` - Vehicle is under maintenance

**Status Transition Rules:**
1. Only vehicles with status `AVAILABLE` can be moved to `MAINTENANCE`
2. Maximum 5% of total fleet can be in maintenance at once
3. All status transitions must be valid

**Example Request:**
```bash
curl -X PUT http://localhost:5001/api/vehicles/550e8400-e29b-41d4-a716-446655440000 \
  -H "Content-Type: application/json" \
  -d '{
    "status": "IN_USE"
  }'
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "licensePlate": "ABC-123",
    "status": "IN_USE",
    "createdAt": "2025-10-26T10:00:00.000Z"
  }
}
```

**Error Responses:**

**404 Not Found:**
```json
{
  "success": false,
  "error": {
    "message": "Vehicle not found"
  }
}
```

**400 Bad Request (Invalid Transition):**
```json
{
  "success": false,
  "error": {
    "message": "Invalid status transition: Only AVAILABLE vehicles can be moved to MAINTENANCE"
  }
}
```

**400 Bad Request (Capacity Limit):**
```json
{
  "success": false,
  "error": {
    "message": "Maintenance capacity limit reached. Maximum 50 vehicles (5% of 1000) can be in maintenance."
  }
}
```

**400 Bad Request (Validation):**
```json
{
  "success": false,
  "error": {
    "message": "Validation failed: Invalid status value"
  }
}
```

---

### 6. Delete Vehicle

#### DELETE `/api/vehicles/:id`
Delete a vehicle from the system.

**Path Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `id` | UUID | Yes | Unique vehicle identifier |

**Business Rules:**
- Only vehicles with status `AVAILABLE` can be deleted
- Vehicles `IN_USE` or in `MAINTENANCE` cannot be deleted

**Example Request:**
```bash
curl -X DELETE http://localhost:5001/api/vehicles/550e8400-e29b-41d4-a716-446655440000
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "message": "Vehicle deleted successfully"
}
```

**Error Responses:**

**404 Not Found:**
```json
{
  "success": false,
  "error": {
    "message": "Vehicle not found"
  }
}
```

**400 Bad Request:**
```json
{
  "success": false,
  "error": {
    "message": "Cannot delete vehicle: Only AVAILABLE vehicles can be deleted"
  }
}
```

---

### 7. Get Maintenance Statistics

#### GET `/api/vehicles/stats`
Get current maintenance statistics for the fleet.

**Example Request:**
```bash
curl http://localhost:5001/api/vehicles/stats
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "currentCount": 25,
    "maxAllowed": 50,
    "totalVehicles": 1000
  }
}
```

**Response Fields:**
- `currentCount` - Number of vehicles currently in maintenance
- `maxAllowed` - Maximum allowed vehicles in maintenance (5% of total fleet, minimum 1)
- `totalVehicles` - Total number of vehicles in the fleet

---

## Data Models

### Vehicle Object
```typescript
{
  id: string;              // UUID format
  licensePlate: string;    // Format: ABC-123 (3 uppercase letters, hyphen, 3 digits)
  status: VehicleStatus;   // Enum: "AVAILABLE" | "IN_USE" | "MAINTENANCE"
  createdAt: string;       // ISO 8601 date-time format
}
```

### Vehicle Status Enum
```typescript
enum VehicleStatus {
  AVAILABLE = "AVAILABLE",     // Vehicle is ready for use
  IN_USE = "IN_USE",           // Vehicle is currently being used
  MAINTENANCE = "MAINTENANCE"  // Vehicle is under maintenance
}
```

---

## Error Response Format

All error responses follow this consistent format:

```json
{
  "success": false,
  "error": {
    "message": "Error description",
    "code": "ERROR_CODE"  // Optional
  }
}
```

### Common HTTP Status Codes

| Status Code | Description |
|-------------|-------------|
| 200 | Success - Request completed successfully |
| 201 | Created - Resource created successfully |
| 400 | Bad Request - Invalid input or validation error |
| 404 | Not Found - Resource not found |
| 500 | Internal Server Error - Server-side error |

---

## Business Rules Summary

### License Plate Format
- Must be exactly 7 characters
- Format: `ABC-123` (3 uppercase letters, hyphen, 3 digits)
- Must be unique across all vehicles

### Status Transitions
1. **To MAINTENANCE:**
   - Only `AVAILABLE` vehicles can be moved to maintenance
   - Maximum 5% of total fleet can be in maintenance
   - Minimum 1 vehicle allowed in maintenance

2. **From MAINTENANCE:**
   - Can be moved to any status

3. **General:**
   - All other transitions are allowed

### Deletion Rules
- Only vehicles with status `AVAILABLE` can be deleted
- Vehicles `IN_USE` or in `MAINTENANCE` cannot be deleted

### Maintenance Capacity
- Maximum 5% of total fleet can be in maintenance at any time
- Minimum 1 vehicle can be in maintenance (even if fleet is small)
- Formula: `Math.max(1, Math.ceil(totalVehicles * 0.05))`

---

## Example Workflows

### 1. Creating and Using a Vehicle
```bash
# Step 1: Create a vehicle
curl -X POST http://localhost:5001/api/vehicles \
  -H "Content-Type: application/json" \
  -d '{"licensePlate": "ABC-123"}'

# Step 2: Update status to IN_USE
curl -X PUT http://localhost:5001/api/vehicles/{id} \
  -H "Content-Type: application/json" \
  -d '{"status": "IN_USE"}'

# Step 3: Return to available
curl -X PUT http://localhost:5001/api/vehicles/{id} \
  -H "Content-Type: application/json" \
  -d '{"status": "AVAILABLE"}'

# Step 4: Delete vehicle (only when AVAILABLE)
curl -X DELETE http://localhost:5001/api/vehicles/{id}
```

### 2. Maintenance Workflow
```bash
# Step 1: Check maintenance capacity
curl http://localhost:5001/api/vehicles/stats

# Step 2: Get available vehicles
curl http://localhost:5001/api/vehicles?status=AVAILABLE

# Step 3: Move vehicle to maintenance (must be AVAILABLE)
curl -X PUT http://localhost:5001/api/vehicles/{id} \
  -H "Content-Type: application/json" \
  -d '{"status": "MAINTENANCE"}'

# Step 4: Complete maintenance and return to available
curl -X PUT http://localhost:5001/api/vehicles/{id} \
  -H "Content-Type: application/json" \
  -d '{"status": "AVAILABLE"}'
```

### 3. Bulk Operations
```bash
# Create 1000 test vehicles
curl -X POST http://localhost:5001/api/vehicles/bulk \
  -H "Content-Type: application/json" \
  -d '{"count": 1000}'

# Filter and search
curl "http://localhost:5001/api/vehicles?status=AVAILABLE&search=ABC"
```

---

## Rate Limiting & Performance

- The API currently has no rate limiting
- Bulk operations are limited to 10,000 vehicles per request
- Large vehicle listings may take time to load
- Consider pagination for production use (not currently implemented)

---

## Development & Testing

### Running the API
```bash
# Development mode
cd backend
npm run dev

# Production build
npm run build
npm start
```

### Running Tests
```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Generate coverage report
npm run test:coverage
```

### Seeding Data
```bash
# Seed initial vehicles
npm run seed

# Seed 5000 vehicles for testing
npm run seed:5000
```

---

## Technologies Used

- **Framework:** Express.js
- **Database:** PostgreSQL with Prisma ORM
- **Documentation:** Swagger/OpenAPI 3.0
- **Language:** TypeScript
- **Security:** Helmet.js, CORS
- **Logging:** Morgan

---

## Support

For issues, questions, or contributions, please refer to the project repository or contact the API support team.

**API Version:** 1.0.0  
**Last Updated:** October 2025

