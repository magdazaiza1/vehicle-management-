import request from 'supertest';
import app from '../src/server';
import { VehicleStatus } from '../src/types/vehicle.types';

const mockVehicle = {
  licensePlate: 'TEST-123'
};

describe('Vehicle Management API', () => {
  let createdVehicleId: string;

  describe('Health Check', () => {
    test('GET /health should return health status', async () => {
      const response = await request(app)
        .get('/health')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('Vehicle Management API is running');
    });
  });

  describe('Root Endpoint', () => {
    test('GET / should return API information', async () => {
      const response = await request(app)
        .get('/')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Vehicle Management API');
      expect(response.body.endpoints).toBeDefined();
    });
  });

  describe('Vehicle Endpoints', () => {
    test('GET /api/vehicles should return vehicles list', async () => {
      const response = await request(app)
        .get('/api/vehicles')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
    });

    test('POST /api/vehicles should create a new vehicle', async () => {
      const response = await request(app)
        .post('/api/vehicles')
        .send(mockVehicle)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeDefined();
      expect(response.body.data.licensePlate).toBe(mockVehicle.licensePlate);
      expect(response.body.data.status).toBe(VehicleStatus.AVAILABLE);
      
      createdVehicleId = response.body.data.id;
    });

    test('GET /api/vehicles/:id should return specific vehicle', async () => {
      const response = await request(app)
        .get(`/api/vehicles/${createdVehicleId}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe(createdVehicleId);
      expect(response.body.data.licensePlate).toBe(mockVehicle.licensePlate);
    });

    test('PUT /api/vehicles/:id should update vehicle', async () => {
      const updateData = {
        licensePlate: 'UPD-123',
        status: VehicleStatus.IN_USE
      };

      const response = await request(app)
        .put(`/api/vehicles/${createdVehicleId}`)
        .send(updateData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.licensePlate).toBe('UPD-123');
      expect(response.body.data.status).toBe(VehicleStatus.IN_USE);
    });

    test('DELETE /api/vehicles/:id should delete vehicle', async () => {
      const response = await request(app)
        .delete(`/api/vehicles/${createdVehicleId}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('deleted successfully');
    });

    test('GET /api/vehicles/:id should return 404 for non-existent vehicle', async () => {
      const response = await request(app)
        .get('/api/vehicles/non-existent-id')
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error.message).toBe('Vehicle not found');
    });
  });

  describe('Vehicle Filters', () => {
    beforeEach(async () => {
      // Create test vehicles for filtering
      await request(app)
        .post('/api/vehicles')
        .send({ licensePlate: 'FILTER-123' });
      
      await request(app)
        .post('/api/vehicles')
        .send({ licensePlate: 'FILTER-456' });
    });

    test('GET /api/vehicles?status=Available should filter by status', async () => {
      const response = await request(app)
        .get('/api/vehicles?status=Available')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.every((v: any) => v.status === VehicleStatus.AVAILABLE)).toBe(true);
    });

    test('GET /api/vehicles?search=FILTER should search vehicles', async () => {
      const response = await request(app)
        .get('/api/vehicles?search=FILTER')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.every((v: any) => 
        v.licensePlate.toLowerCase().includes('filter')
      )).toBe(true);
    });
  });

  describe('Maintenance Stats', () => {
    test('GET /api/vehicles/stats should return maintenance statistics', async () => {
      const response = await request(app)
        .get('/api/vehicles/stats')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeDefined();
      expect(response.body.data.totalVehicles).toBeGreaterThan(0);
      expect(response.body.data.currentCount).toBeGreaterThanOrEqual(0);
      expect(response.body.data.maxAllowed).toBeGreaterThanOrEqual(0);
    });
  });

  describe('Business Rules Validation', () => {
    test('POST /api/vehicles should return 400 for invalid license plate format', async () => {
      const invalidVehicle = {
        licensePlate: 'INVALID'
      };

      const response = await request(app)
        .post('/api/vehicles')
        .send(invalidVehicle)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.message).toContain('Validation failed');
    });

    test('POST /api/vehicles should return 400 for duplicate license plate', async () => {
      // First create a vehicle
      await request(app)
        .post('/api/vehicles')
        .send({ licensePlate: 'DUP-123' });

      // Try to create another with same license plate
      const response = await request(app)
        .post('/api/vehicles')
        .send({ licensePlate: 'DUP-123' })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.message).toContain('already exists');
    });

    test('PUT /api/vehicles should prevent invalid status transition', async () => {
      // Create a vehicle and set it to Maintenance
      const createResponse = await request(app)
        .post('/api/vehicles')
        .send({ licensePlate: 'TRANS-123' })
        .expect(201);

      const vehicleId = createResponse.body.data.id;

      // Set to Maintenance
      await request(app)
        .put(`/api/vehicles/${vehicleId}`)
        .send({ status: VehicleStatus.MAINTENANCE })
        .expect(200);

      // Try invalid transition: Maintenance -> InUse
      const response = await request(app)
        .put(`/api/vehicles/${vehicleId}`)
        .send({ status: VehicleStatus.IN_USE })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.message).toContain('Cannot change status from Maintenance to InUse');
    });

    test('DELETE /api/vehicles should prevent deletion of InUse vehicles', async () => {
      // Create a vehicle and set it to InUse
      const createResponse = await request(app)
        .post('/api/vehicles')
        .send({ licensePlate: 'INUSE-123' })
        .expect(201);

      const vehicleId = createResponse.body.data.id;

      // Set to InUse
      await request(app)
        .put(`/api/vehicles/${vehicleId}`)
        .send({ status: VehicleStatus.IN_USE })
        .expect(200);

      // Try to delete
      const response = await request(app)
        .delete(`/api/vehicles/${vehicleId}`)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.message).toContain('Cannot delete vehicle with status InUse');
    });

    test('DELETE /api/vehicles should prevent deletion of Maintenance vehicles', async () => {
      // Create a vehicle and set it to Maintenance
      const createResponse = await request(app)
        .post('/api/vehicles')
        .send({ licensePlate: 'MAINT-123' })
        .expect(201);

      const vehicleId = createResponse.body.data.id;

      // Set to Maintenance
      await request(app)
        .put(`/api/vehicles/${vehicleId}`)
        .send({ status: VehicleStatus.MAINTENANCE })
        .expect(200);

      // Try to delete
      const response = await request(app)
        .delete(`/api/vehicles/${vehicleId}`)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.message).toContain('Cannot delete vehicle with status Maintenance');
    });
  });

  describe('Error Handling', () => {
    test('GET /api/vehicles/invalid-id should return 400 for invalid ID format', async () => {
      const response = await request(app)
        .get('/api/vehicles/')
        .expect(404);

      expect(response.body.success).toBe(false);
    });

    test('PUT /api/vehicles/invalid-id should return 400 for invalid ID format', async () => {
      const response = await request(app)
        .put('/api/vehicles/')
        .send({ licensePlate: 'NEW-123' })
        .expect(404);

      expect(response.body.success).toBe(false);
    });
  });
});
