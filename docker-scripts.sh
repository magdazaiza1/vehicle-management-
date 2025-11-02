#!/bin/bash

# Docker Development Scripts for Vehicle Management System
# 🚗 Modern Blue-Gray Gradient Vehicle Management with Docker

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Function to check if Docker is running
check_docker() {
    if ! docker info > /dev/null 2>&1; then
        print_error "Docker is not running. Please start Docker and try again."
        exit 1
    fi
}

# Function to start the application
start_app() {
    print_status "Starting Vehicle Management System with Docker Compose..."
    print_status "🐳 Building and starting all services..."
    
    docker-compose up --build -d
    
    print_success "✅ All services started successfully!"
    print_status "🌐 Frontend: http://localhost:3000"
    print_status "🔧 Backend API: http://localhost:5001"
    print_status "🗄️  PostgreSQL: localhost:5432"
    print_status "📊 Redis: localhost:6379"
}

# Function to stop the application
stop_app() {
    print_status "Stopping Vehicle Management System..."
    docker-compose down
    print_success "✅ All services stopped successfully!"
}

# Function to restart the application
restart_app() {
    print_status "Restarting Vehicle Management System..."
    docker-compose restart
    print_success "✅ All services restarted successfully!"
}

# Function to view logs
view_logs() {
    if [ -z "$1" ]; then
        print_status "Showing logs for all services..."
        docker-compose logs -f
    else
        print_status "Showing logs for service: $1"
        docker-compose logs -f "$1"
    fi
}

# Function to run database migrations
migrate_db() {
    print_status "Running database migrations..."
    docker-compose exec backend npx prisma migrate deploy
    print_success "✅ Database migrations completed!"
}

# Function to seed the database
seed_db() {
    print_status "Seeding database with sample data..."
    docker-compose exec backend npm run seed
    print_success "✅ Database seeded successfully!"
}

# Function to seed bulk vehicles
seed_bulk() {
    local count=${1:-5000}
    print_status "Seeding $count vehicles..."
    docker-compose exec backend npx tsx src/seed-5000-vehicles.ts
    print_success "✅ Bulk seeding completed!"
}

# Function to reset the database
reset_db() {
    print_warning "This will delete all data in the database. Are you sure? (y/N)"
    read -r response
    if [[ "$response" =~ ^([yY][eE][sS]|[yY])$ ]]; then
        print_status "Resetting database..."
        docker-compose exec backend npx prisma migrate reset --force
        print_success "✅ Database reset successfully!"
    else
        print_status "Database reset cancelled."
    fi
}

# Function to show status
show_status() {
    print_status "Vehicle Management System Status:"
    echo ""
    docker-compose ps
    echo ""
    print_status "Service Health:"
    docker-compose exec backend curl -f http://localhost:5001/health || print_error "Backend is not responding"
    docker-compose exec frontend wget -q --spider http://localhost:3000 || print_error "Frontend is not responding"
}

# Function to clean up
cleanup() {
    print_status "Cleaning up Docker resources..."
    docker-compose down -v --remove-orphans
    docker system prune -f
    print_success "✅ Cleanup completed!"
}

# Function to show help
show_help() {
    echo "🚗 Vehicle Management System - Docker Scripts"
    echo ""
    echo "Usage: $0 [COMMAND]"
    echo ""
    echo "Commands:"
    echo "  start       Start all services"
    echo "  stop        Stop all services"
    echo "  restart     Restart all services"
    echo "  logs        View logs (optionally specify service name)"
    echo "  migrate     Run database migrations"
    echo "  seed        Seed database with sample data"
    echo "  bulk        Seed database with 5,000 vehicles"
    echo "  reset       Reset database (WARNING: deletes all data)"
    echo "  status      Show service status"
    echo "  cleanup     Clean up Docker resources"
    echo "  help        Show this help message"
    echo ""
    echo "Examples:"
    echo "  $0 start"
    echo "  $0 logs backend"
    echo "  $0 migrate"
    echo "  $0 seed"
}

# Main script logic
case "${1:-help}" in
    start)
        check_docker
        start_app
        ;;
    stop)
        check_docker
        stop_app
        ;;
    restart)
        check_docker
        restart_app
        ;;
    logs)
        check_docker
        view_logs "$2"
        ;;
    migrate)
        check_docker
        migrate_db
        ;;
    seed)
        check_docker
        seed_db
        ;;
    bulk)
        check_docker
        seed_bulk
        ;;
    reset)
        check_docker
        reset_db
        ;;
    status)
        check_docker
        show_status
        ;;
    cleanup)
        check_docker
        cleanup
        ;;
    help|--help|-h)
        show_help
        ;;
    *)
        print_error "Unknown command: $1"
        show_help
        exit 1
        ;;
esac
