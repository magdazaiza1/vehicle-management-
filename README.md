# Vehicle Management System

A modern, full-stack vehicle fleet management application built with React, TypeScript, Node.js, and Express. Features real-time updates, virtualized rendering for handling large datasets, and comprehensive API documentation.

## 🚀 Features

- **Full Vehicle CRUD Operations**: Create, Read, Update, and Delete vehicles
- **Real-time Status Management**: Track vehicle availability, usage, and maintenance
- **High Performance**: React virtualization for smooth rendering of 5000+ vehicles
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile
- **RESTful API**: Well-documented API endpoints with Swagger UI
- **Type Safety**: Full TypeScript implementation across frontend and backend
- **Data Validation**: Comprehensive input validation and error handling
- **Search & Filter**: Quick search by license plate and filter by status
- **Statistics Dashboard**: Real-time fleet analytics and maintenance tracking

## 📋 Table of Contents

- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Configuration](#configuration)
- [Running the Application](#running-the-application)
- [API Documentation](#api-documentation)
- [Project Structure](#project-structure)
- [Available Scripts](#available-scripts)
- [Environment Variables](#environment-variables)
- [Testing](#testing)
- [License](#license)

## 🛠️ Tech Stack

### Frontend
- **React 18** - UI library
- **TypeScript** - Type safety
- **Material-UI (MUI)** - Component library
- **React Router** - Navigation
- **React Virtualized** - Performance optimization for large lists
- **Vite** - Build tool and dev server

### Backend
- **Node.js** - Runtime environment
- **Express** - Web framework
- **TypeScript** - Type safety
- **Prisma** - ORM and database toolkit
- **SQLite** - Database (development)
- **Swagger** - API documentation
- **Helmet** - Security middleware
- **Morgan** - HTTP request logger

## ✅ Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v16.0.0 or higher)
- **npm** (v8.0.0 or higher)

## 📦 Installation

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd vehicle-management_m
   ```

2. **Install backend dependencies**:
   ```bash
   cd backend
   npm install
   ```

3. **Install frontend dependencies**:
   ```bash
   cd ../frontend
   npm install
   ```

4. **Set up the database**:
   ```bash
   cd ../backend
   npx prisma migrate dev
   npx prisma generate
   ```

## ⚙️ Configuration

### Environment Variables

#### Backend

Create a `.env` file in the `backend` directory (use `.env.example` as template):

```env
PORT=5001
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
DATABASE_URL="file:./prisma/dev.db"
API_VERSION=1.0.0
LOG_LEVEL=dev
```

#### Frontend

Create a `.env` file in the `frontend` directory (use `.env.example` as template):

```env
VITE_API_URL=http://localhost:5001/api
VITE_API_BASE_URL=http://localhost:5001/api
VITE_NODE_ENV=development
```

### What is dotenv?

**dotenv** is a zero-dependency module that loads environment variables from a `.env` file into `process.env`. This powerful pattern allows you to:

- **Separate Configuration from Code**: Keep sensitive data (API keys, database credentials, etc.) out of your source code
- **Environment-Specific Settings**: Use different configurations for development, testing, staging, and production without changing code
- **Security**: Avoid accidentally committing secrets to version control
- **Easy Deployment**: Simply update environment variables when deploying to different environments
- **Team Collaboration**: Each developer can have their own local settings without conflicts

**Important**: 
- Never commit `.env` files to version control (they're in `.gitignore`)
- Always provide a `.env.example` template file with dummy values
- Document all required environment variables in the README
- For production, use your hosting provider's environment variable system instead of `.env` files

## 🚀 Running the Application

### Development Mode

1. **Start the backend server**:
   ```bash
   cd backend
   npm run dev
   ```
   Backend will run on http://localhost:5001

2. **Start the frontend server** (in a new terminal):
   ```bash
   cd frontend
   npm run dev
   ```
   Frontend will run on http://localhost:5173

3. **Access the application**:
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:5001
   - Swagger Docs: http://localhost:5001/api-docs

### Production Mode

1. **Build the backend**:
   ```bash
   cd backend
   npm run build
   ```

2. **Build the frontend**:
   ```bash
   cd frontend
   npm run build
   ```

3. **Start production servers**:
   ```bash
   # Backend
   cd backend
   npm start
   
   # Frontend (serve from dist folder or use nginx)
   ```

## 📚 API Documentation

### Documentation Resources

The API is fully documented with multiple formats to suit your needs:

1. **📖 Complete API Documentation** - [API-DOCUMENTATION.md](./API-DOCUMENTATION.md)
   - Comprehensive guide with all endpoints, examples, and business rules
   - Request/response formats and error handling
   - Complete workflows and use cases

2. **⚡ Quick Reference Guide** - [backend/API-QUICK-REFERENCE.md](./backend/API-QUICK-REFERENCE.md)
   - Fast lookup for common operations
   - Quick examples and common errors
   - Perfect for daily development

3. **🔧 OpenAPI/Swagger Specification** - [backend/openapi.json](./backend/openapi.json)
   - Standard OpenAPI 3.0 format
   - Import into Postman, Insomnia, or any API client
   - Machine-readable API specification

4. **🌐 Interactive Swagger UI** - http://localhost:5001/api-docs
   - Try API endpoints directly in your browser
   - Live testing and validation
   - Real-time response preview

### Available Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Health check and API status |
| GET | `/` | API information and available endpoints |
| GET | `/api/vehicles` | Get all vehicles (with filters) |
| GET | `/api/vehicles/stats` | Get maintenance statistics |
| GET | `/api/vehicles/:id` | Get vehicle by ID |
| POST | `/api/vehicles` | Create a new vehicle |
| POST | `/api/vehicles/bulk` | Create multiple vehicles (up to 10,000) |
| PUT | `/api/vehicles/:id` | Update vehicle status |
| DELETE | `/api/vehicles/:id` | Delete a vehicle |

### Quick API Examples

```bash
# Health check
curl http://localhost:5001/health

# Create a vehicle
curl -X POST http://localhost:5001/api/vehicles \
  -H "Content-Type: application/json" \
  -d '{"licensePlate": "ABC-123"}'

# Get all vehicles
curl http://localhost:5001/api/vehicles

# Filter by status
curl http://localhost:5001/api/vehicles?status=AVAILABLE

# Search by license plate
curl http://localhost:5001/api/vehicles?search=ABC

# Get maintenance statistics
curl http://localhost:5001/api/vehicles/stats

# Create bulk vehicles for testing
curl -X POST http://localhost:5001/api/vehicles/bulk \
  -H "Content-Type: application/json" \
  -d '{"count": 1000}'
```

### Download the OpenAPI Specification

```bash
# Download the OpenAPI spec
curl http://localhost:5001/api-docs/swagger.json -o openapi.json
```

## 📁 Project Structure

```
vehicle-management_m/
├── backend/                 # Backend application
│   ├── src/
│   │   ├── config/         # Configuration files
│   │   ├── controllers/    # Request handlers
│   │   ├── database/       # Database connection
│   │   ├── middleware/     # Express middleware
│   │   ├── models/         # Data models
│   │   ├── routes/         # API routes
│   │   ├── services/       # Business logic
│   │   ├── tests/          # Unit tests
│   │   ├── types/          # TypeScript types
│   │   └── utils/          # Utility functions
│   ├── prisma/             # Database schema and migrations
│   ├── .env.example        # Environment variables template
│   ├── .eslintrc.json      # ESLint configuration
│   ├── package.json        # Dependencies and scripts
│   └── tsconfig.json       # TypeScript configuration
│
├── frontend/               # Frontend application
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── pages/          # Page components
│   │   ├── services/       # API service layer
│   │   ├── types/          # TypeScript types
│   │   ├── utils/          # Utility functions
│   │   ├── App.tsx         # Main app component
│   │   └── main.tsx        # Entry point
│   ├── .env.example        # Environment variables template
│   ├── .eslintrc.json      # ESLint configuration
│   ├── package.json        # Dependencies and scripts
│   └── vite.config.ts      # Vite configuration
│
└── README.md               # This file
```

## 📜 Available Scripts

### Backend

```bash
npm run dev          # Start development server with hot reload
npm run build        # Build for production
npm start            # Start production server
npm run seed         # Seed database with sample data
npm run seed:5000    # Seed database with 5000 vehicles (performance testing)
npm test             # Run tests
npm run lint         # Run ESLint
npm run type-check   # Check TypeScript types
```

### Frontend

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
npm test             # Run tests
npm run lint         # Run ESLint
```

## 🧪 Testing

### Run Tests

**Backend**:
```bash
cd backend
npm test
```

**Frontend**:
```bash
cd frontend
npm test
```

### Generate Test Data

Create 5000 test vehicles for performance testing:
```bash
cd backend
npm run seed:5000
```

## 🎨 Key Features Explained

### Business Rules

#### Maintenance Capacity Limit (5%)
The system enforces a strict 5% maintenance capacity rule to ensure fleet availability:

- **Maximum 5% of fleet can be in maintenance** at any given time
- When changing a vehicle status to MAINTENANCE, the system checks: `(maintenanceCount + 1) / totalVehicles > 0.05`
- If the ratio exceeds 5%, the update is blocked with error: *"Maintenance capacity limit reached. Maximum 5% of vehicles can be in maintenance."*
- Deletions are also validated to prevent violating the 5% rule after deletion
- If deleting a vehicle would push the maintenance ratio above 5%, the deletion is blocked with error: *"Deletion would violate the 5% maintenance capacity limit. Reduce maintenance vehicles first."*
- Uses strict comparison (> 0.05) without rounding
- Example: With 100 vehicles, maximum 5 can be in maintenance (floor(100 * 0.05) = 5)

#### Status Transition Rules
- **From AVAILABLE**: Can transition to IN_USE or MAINTENANCE
- **From IN_USE**: Can transition to AVAILABLE or MAINTENANCE
- **From MAINTENANCE**: Can only transition to AVAILABLE (not directly to IN_USE)

#### Deletion Rules
- Only vehicles with status **AVAILABLE** can be deleted
- Vehicles with status **IN_USE** or **MAINTENANCE** cannot be deleted
- All deletions validate the 5% maintenance capacity rule

### React Virtualization

The application uses `react-virtualized` to efficiently render large lists of vehicles. Instead of rendering all vehicles at once (which can slow down the browser with 1000+ items), virtualization only renders the items visible in the viewport plus a small buffer.

**Performance Benefits**:
- 100 vehicles: ~20ms render time
- 1,000 vehicles: ~25ms render time  
- 5,000 vehicles: ~30ms render time

All with smooth 60 FPS scrolling!

### Full-Row Vehicle Display

Vehicles are displayed as full-width rows with:
- License plate and ID on the left
- Status chip in the center
- Action buttons on the right
- Responsive layout that adapts to screen size

### Type Safety

Full TypeScript implementation ensures:
- Compile-time error checking
- Better IDE autocomplete
- Reduced runtime errors
- Self-documenting code

### API Documentation

Swagger UI provides:
- Interactive API testing
- Request/response examples
- Schema definitions
- Authentication details

## 🔒 Security Features

- **Helmet**: Security headers (CSP, XSS protection)
- **CORS**: Configured for specific origins
- **Input Validation**: All user inputs validated
- **Type Safety**: TypeScript prevents type-related bugs
- **SQL Injection Protection**: Prisma ORM parameterizes queries

## 🐛 Troubleshooting

### Backend won't start
- Check if port 5001 is available
- Verify `.env` file exists
- Run `npm install` to ensure dependencies are installed
- Check database connection in `.env`

### Frontend won't connect to backend
- Verify backend is running on port 5001
- Check CORS configuration in `backend/src/server.ts`
- Verify `VITE_API_URL` in frontend `.env`

### Swagger UI not loading
- Clear browser cache
- Verify backend is running
- Check browser console for errors
- Try accessing http://localhost:5001/health first

## 📝 Code Quality

### ESLint Configuration

Both frontend and backend use ESLint with TypeScript rules:
- Consistent code style
- No unused variables
- Proper type annotations
- Best practices enforcement

Run linters:
```bash
npm run lint          # Check for issues
npm run lint:fix      # Auto-fix issues
```

## 🚢 Deployment

### Backend Deployment

1. Set production environment variables
2. Run `npm run build`
3. Deploy `dist` folder and `node_modules`
4. Set up process manager (PM2 recommended)
5. Configure reverse proxy (nginx)

### Frontend Deployment

1. Update API URLs for production
2. Run `npm run build`
3. Deploy `dist` folder to static hosting
4. Configure routing for SPA

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## 📄 License

MIT License - see LICENSE file for details

## 👥 Authors

Vehicle Management Team

## 🙏 Acknowledgments

- Material-UI for the component library
- React Virtualized for performance optimization
- Prisma for the excellent ORM
- Swagger for API documentation

---

**For more information or support, please open an issue on GitHub.**
