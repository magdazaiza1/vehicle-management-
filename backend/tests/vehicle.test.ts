import request from 'supertest';
import app from '../src/server';
import { prisma } from '../src/database/prisma';

describe('Vehicle API Tests', () => {
  beforeEach(async () => {
    // Clean up database before each test
    await prisma.vehicle.deleteMany();
  });

  afterAll(async () => {
    // Clean up after all tests
    await prisma.vehicle.deleteMany();
    await prisma.$disconnect();
  });

  describe('GET /api/vehicles', () => {
    it('should return empty array when no vehicles exist', async () => {
      const response = await request(app)
        .get('/api/vehicles')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toEqual([]);
    });

    it('should return all vehicles', async () => {
      // Create test vehicles
      const vehicle1 = await prisma.vehicle.create({
        data: {
          licensePlate: 'ABC-123',
          status: 'AVAILABLE',
        },
      });

      const vehicle2 = await prisma.vehicle.create({
        data: {
          licensePlate: 'DEF-456',
          status: 'IN_USE',
        },
      });

      const response = await request(app)
        .get('/api/vehicles')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(2);
      expect(response.body.data).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            licensePlate: 'ABC-123',
            status: 'AVAILABLE',
          }),
          expect.objectContaining({
            licensePlate: 'DEF-456',
            status: 'IN_USE',
          }),
        ])
      );
    });

    it('should filter vehicles by status', async () => {
      // Create test vehicles
      await prisma.vehicle.create({
        data: {
          licensePlate: 'ABC-123',
          status: 'AVAILABLE',
        },
      });

      await prisma.vehicle.create({
        data: {
          licensePlate: 'DEF-456',
          status: 'IN_USE',
        },
      });

      const response = await request(app)
        .get('/api/vehicles?status=AVAILABLE')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(1);
      expect(response.body.data[0].status).toBe('AVAILABLE');
    });

    it('should search vehicles by license plate', async () => {
      // Create test vehicles
      await prisma.vehicle.create({
        data: {
          licensePlate: 'ABC-123',
          status: 'AVAILABLE',
        },
      });

      await prisma.vehicle.create({
        data: {
          licensePlate: 'DEF-456',
          status: 'IN_USE',
        },
      });

      const response = await request(app)
        .get('/api/vehicles?search=ABC')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(1);
      expect(response.body.data[0].licensePlate).toBe('ABC-123');
    });
  });

  describe('GET /api/vehicles/:id', () => {
    it('should return a specific vehicle', async () => {
      const vehicle = await prisma.vehicle.create({
        data: {
          licensePlate: 'ABC-123',
          status: 'AVAILABLE',
        },
      });

      const response = await request(app)
        .get(`/api/vehicles/${vehicle.id}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.licensePlate).toBe('ABC-123');
      expect(response.body.data.status).toBe('AVAILABLE');
    });

    it('should return 404 for non-existent vehicle', async () => {
      const response = await request(app)
        .get('/api/vehicles/non-existent-id')
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error.message).toBe('Vehicle not found');
    });
  });

  describe('POST /api/vehicles', () => {
    it('should create a new vehicle', async () => {
      const vehicleData = {
        licensePlate: 'ABC-123',
      };

      const response = await request(app)
        .post('/api/vehicles')
        .send(vehicleData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.licensePlate).toBe('ABC-123');
      expect(response.body.data.status).toBe('AVAILABLE');
      expect(response.body.data.id).toBeDefined();
    });

    it('should return 400 for duplicate license plate', async () => {
      // Create first vehicle
      await prisma.vehicle.create({
        data: {
          licensePlate: 'ABC-123',
          status: 'AVAILABLE',
        },
      });

      const vehicleData = {
        licensePlate: 'ABC-123',
      };

      const response = await request(app)
        .post('/api/vehicles')
        .send(vehicleData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.message).toContain('already exists');
    });

    it('should return 400 for invalid license plate format', async () => {
      const vehicleData = {
        licensePlate: 'invalid-format',
      };

      const response = await request(app)
        .post('/api/vehicles')
        .send(vehicleData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.message).toContain('Validation failed');
    });

    it('should return 400 for missing license plate', async () => {
      const response = await request(app)
        .post('/api/vehicles')
        .send({})
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.message).toContain('Validation failed');
    });
  });

  describe('PUT /api/vehicles/:id', () => {
    it('should update a vehicle', async () => {
      const vehicle = await prisma.vehicle.create({
        data: {
          licensePlate: 'ABC-123',
          status: 'AVAILABLE',
        },
      });

      const updateData = {
        licensePlate: 'XYZ-789',
        status: 'IN_USE',
      };

      const response = await request(app)
        .put(`/api/vehicles/${vehicle.id}`)
        .send(updateData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.licensePlate).toBe('XYZ-789');
      expect(response.body.data.status).toBe('IN_USE');
    });

    it('should return 404 for non-existent vehicle', async () => {
      const updateData = {
        licensePlate: 'XYZ-789',
      };

      const response = await request(app)
        .put('/api/vehicles/non-existent-id')
        .send(updateData)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error.message).toBe('Vehicle not found');
    });

    it('should validate status transitions', async () => {
      const vehicle = await prisma.vehicle.create({
        data: {
          licensePlate: 'ABC-123',
          status: 'MAINTENANCE',
        },
      });

      const updateData = {
        status: 'IN_USE',
      };

      const response = await request(app)
        .put(`/api/vehicles/${vehicle.id}`)
        .send(updateData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.message).toContain('Cannot change status from Maintenance to InUse');
    });
  });

  describe('DELETE /api/vehicles/:id', () => {
    it('should delete an available vehicle', async () => {
      const vehicle = await prisma.vehicle.create({
        data: {
          licensePlate: 'ABC-123',
          status: 'AVAILABLE',
        },
      });

      const response = await request(app)
        .delete(`/api/vehicles/${vehicle.id}`)
        .expect(204);

      // Verify vehicle is deleted
      const deletedVehicle = await prisma.vehicle.findUnique({
        where: { id: vehicle.id },
      });
      expect(deletedVehicle).toBeNull();
    });

    it('should return 400 when trying to delete vehicle in use', async () => {
      const vehicle = await prisma.vehicle.create({
        data: {
          licensePlate: 'ABC-123',
          status: 'IN_USE',
        },
      });

      const response = await request(app)
        .delete(`/api/vehicles/${vehicle.id}`)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.message).toContain('Cannot delete vehicle with status InUse');
    });

    it('should return 404 for non-existent vehicle', async () => {
      const response = await request(app)
        .delete('/api/vehicles/non-existent-id')
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error.message).toBe('Vehicle not found or could not be deleted');
    });
  });

  describe('GET /api/vehicles/stats', () => {
    it('should return maintenance statistics', async () => {
      // Create test vehicles
      await prisma.vehicle.create({
        data: {
          licensePlate: 'ABC-123',
          status: 'AVAILABLE',
        },
      });

      await prisma.vehicle.create({
        data: {
          licensePlate: 'DEF-456',
          status: 'MAINTENANCE',
        },
      });

      const response = await request(app)
        .get('/api/vehicles/stats')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toEqual({
        currentCount: 1,
        maxAllowed: 0, // 5% of 2 vehicles = 0
        totalVehicles: 2,
      });
    });
  });
});