# API Quick Reference Guide

## 🚀 Quick Start

**Base URL:** `http://localhost:5001`  
**Interactive Docs:** `http://localhost:5001/api-docs`

---

## 📋 Endpoints Summary

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/health` | Health check |
| `GET` | `/` | API information |
| `GET` | `/api/vehicles` | Get all vehicles (with filters) |
| `GET` | `/api/vehicles/stats` | Get maintenance stats |
| `GET` | `/api/vehicles/:id` | Get vehicle by ID |
| `POST` | `/api/vehicles` | Create single vehicle |
| `POST` | `/api/vehicles/bulk` | Create multiple vehicles |
| `PUT` | `/api/vehicles/:id` | Update vehicle status |
| `DELETE` | `/api/vehicles/:id` | Delete vehicle |

---

## 🔍 Quick Examples

### Get All Vehicles
```bash
curl http://localhost:5001/api/vehicles
```

### Filter by Status
```bash
curl http://localhost:5001/api/vehicles?status=AVAILABLE
```

### Search by License Plate
```bash
curl http://localhost:5001/api/vehicles?search=ABC
```

### Get Vehicle by ID
```bash
curl http://localhost:5001/api/vehicles/{id}
```

### Create Vehicle
```bash
curl -X POST http://localhost:5001/api/vehicles \
  -H "Content-Type: application/json" \
  -d '{"licensePlate": "ABC-123"}'
```

### Update Status
```bash
curl -X PUT http://localhost:5001/api/vehicles/{id} \
  -H "Content-Type: application/json" \
  -d '{"status": "IN_USE"}'
```

### Delete Vehicle
```bash
curl -X DELETE http://localhost:5001/api/vehicles/{id}
```

### Get Maintenance Stats
```bash
curl http://localhost:5001/api/vehicles/stats
```

### Create Bulk Vehicles
```bash
curl -X POST http://localhost:5001/api/vehicles/bulk \
  -H "Content-Type: application/json" \
  -d '{"count": 1000}'
```

---

## 📊 Response Format

### Success Response
```json
{
  "success": true,
  "data": { /* response data */ }
}
```

### Error Response
```json
{
  "success": false,
  "error": {
    "message": "Error description"
  }
}
```

---

## 🔑 Key Rules

### License Plate
- Format: `ABC-123` (3 letters, hyphen, 3 digits)
- Must be uppercase
- Must be unique

### Status Values
- `AVAILABLE` - Ready for use
- `IN_USE` - Currently in use
- `MAINTENANCE` - Under maintenance

### Status Transition Rules
- Only `AVAILABLE` → `MAINTENANCE` allowed
- Max 5% of fleet can be in maintenance
- All other transitions are free

### Deletion Rules
- Only `AVAILABLE` vehicles can be deleted
- Cannot delete `IN_USE` or `MAINTENANCE` vehicles

---

## 📖 Full Documentation

For complete documentation with all details, examples, and business rules:
- **Detailed API Docs:** [API-DOCUMENTATION.md](../API-DOCUMENTATION.md)
- **OpenAPI Spec:** [openapi.json](./openapi.json)
- **Interactive UI:** http://localhost:5001/api-docs

---

## 🧪 Testing Examples

### Postman Collection
Import the OpenAPI spec into Postman:
1. Open Postman
2. Click "Import"
3. Select `backend/openapi.json`
4. All endpoints will be imported automatically

### cURL Examples

**Complete workflow:**
```bash
# 1. Check health
curl http://localhost:5001/health

# 2. Create a vehicle
VEHICLE_ID=$(curl -X POST http://localhost:5001/api/vehicles \
  -H "Content-Type: application/json" \
  -d '{"licensePlate": "ABC-123"}' | jq -r '.data.id')

# 3. Use the vehicle
curl -X PUT http://localhost:5001/api/vehicles/$VEHICLE_ID \
  -H "Content-Type: application/json" \
  -d '{"status": "IN_USE"}'

# 4. Return to available
curl -X PUT http://localhost:5001/api/vehicles/$VEHICLE_ID \
  -H "Content-Type: application/json" \
  -d '{"status": "AVAILABLE"}'

# 5. Delete vehicle
curl -X DELETE http://localhost:5001/api/vehicles/$VEHICLE_ID
```

---

## 🐛 Common Errors

| Error | Cause | Solution |
|-------|-------|----------|
| `Vehicle not found` | Invalid ID | Check the vehicle ID exists |
| `License plate must be in format ABC-123` | Invalid format | Use 3 letters, hyphen, 3 digits |
| `Vehicle with license plate ABC-123 already exists` | Duplicate | Use a different license plate |
| `Invalid status transition` | Wrong status change | Only AVAILABLE → MAINTENANCE restricted |
| `Maintenance capacity limit reached` | Too many in maintenance | Wait or move others out of maintenance |
| `Cannot delete vehicle` | Wrong status | Only AVAILABLE vehicles can be deleted |

---

## 💡 Tips

1. **Use the Interactive Docs** - Visit `/api-docs` for a user-friendly interface
2. **Check Maintenance Stats** - Before moving to maintenance, check `/api/vehicles/stats`
3. **Filter Your Queries** - Use status and search parameters to reduce response size
4. **Bulk Operations** - Use `/api/vehicles/bulk` for testing with large datasets
5. **Monitor Response Times** - Large datasets may take time to load

---

## 🔗 Related Resources

- **Main README:** [../README.md](../README.md)
- **Frontend Docs:** [../frontend/README.md](../frontend/README.md)
- **Backend Package:** [./package.json](./package.json)
- **Database Schema:** [./prisma/schema.prisma](./prisma/schema.prisma)

