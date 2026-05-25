.PHONY: help install dev build start stop logs clean restart health test

help:
	@echo "📦 Active Directory Management Application - Makefile Commands"
	@echo ""
	@echo "Development:"
	@echo "  make install       - Install dependencies for all services"
	@echo "  make dev          - Start development environment"
	@echo "  make test         - Run tests"
	@echo "  make lint         - Run linters"
	@echo ""
	@echo "Docker:"
	@echo "  make build        - Build Docker images"
	@echo "  make start        - Start Docker containers"
	@echo "  make stop         - Stop Docker containers"
	@echo "  make restart      - Restart Docker containers"
	@echo "  make logs         - View Docker logs"
	@echo "  make clean        - Stop and remove containers & volumes"
	@echo ""
	@echo "Utilities:"
	@echo "  make health       - Check service health"
	@echo "  make db-reset     - Reset database"
	@echo "  make db-backup    - Backup database"

install:
	@echo "📦 Installing dependencies..."
	cd server && npm install
	cd ../client && npm install
	@echo "✅ Dependencies installed"

dev:
	@echo "🚀 Starting development environment..."
	@echo "Backend:  http://localhost:5000"
	@echo "Frontend: http://localhost:3000"
	@echo ""
	@echo "Starting MongoDB, Backend, and Frontend..."
	@echo "Open 3 terminals and run:"
	@echo "  Terminal 1: cd server && npm run dev"
	@echo "  Terminal 2: cd client && npm start"
	@echo "  Terminal 3: mongod"

build:
	@echo "🔨 Building Docker images..."
	docker-compose -f docker/docker-compose.yml build
	@echo "✅ Build complete"

start:
	@echo "🚀 Starting Docker containers..."
	docker-compose -f docker/docker-compose.yml up -d
	@echo "✅ Containers started"
	@echo "Frontend: http://localhost:3000"
	@echo "Backend:  http://localhost:5000"

stop:
	@echo "⏹️  Stopping Docker containers..."
	docker-compose -f docker/docker-compose.yml down
	@echo "✅ Containers stopped"

restart:
	@echo "🔄 Restarting Docker containers..."
	docker-compose -f docker/docker-compose.yml restart
	@echo "✅ Containers restarted"

logs:
	@echo "📋 Showing Docker logs (Ctrl+C to exit)..."
	docker-compose -f docker/docker-compose.yml logs -f

health:
	@echo "💊 Checking service health..."
	@echo "Backend:  $$(curl -s http://localhost:5000/health || echo 'DOWN')"
	@echo "Frontend: $$(curl -s http://localhost:3000 > /dev/null && echo 'UP' || echo 'DOWN')"
	@echo "MongoDB:  $$(docker ps -f name=ad-mongodb | grep -q ad-mongodb && echo 'UP' || echo 'DOWN')"

clean:
	@echo "🧹 Cleaning up..."
	docker-compose -f docker/docker-compose.yml down -v
	@echo "✅ Cleanup complete"

test:
	@echo "🧪 Running tests..."
	cd server && npm test
	cd ../client && npm test

db-reset:
	@echo "♻️  Resetting database..."
	docker-compose -f docker/docker-compose.yml down -v
	docker-compose -f docker/docker-compose.yml up -d
	@echo "✅ Database reset"

db-backup:
	@echo "💾 Backing up database..."
	docker exec ad-mongodb mongodump --out /data/backup
	@echo "✅ Database backed up"

.PHONY: prod-build prod-start prod-stop prod-logs

prod-build:
	@echo "🔨 Building production Docker images..."
	docker-compose -f docker/docker-compose.prod.yml build
	@echo "✅ Production build complete"

prod-start:
	@echo "🚀 Starting production environment..."
	docker-compose -f docker/docker-compose.prod.yml up -d
	@echo "✅ Production started"

prod-stop:
	@echo "⏹️  Stopping production environment..."
	docker-compose -f docker/docker-compose.prod.yml down
	@echo "✅ Production stopped"

prod-logs:
	@echo "📋 Showing production logs..."
	docker-compose -f docker/docker-compose.prod.yml logs -f
