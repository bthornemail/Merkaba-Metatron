.PHONY: build up down logs restart clean help

help:
	@echo "Logos Metaverse Docker Commands:"
	@echo "  make build    - Build all Docker images"
	@echo "  make up       - Start all services"
	@echo "  make down     - Stop all services"
	@echo "  make logs     - View logs"
	@echo "  make restart  - Restart all services"
	@echo "  make clean    - Remove containers and images"
	@echo "  make dev      - Start only signaling server (for local dev)"

build:
	cd .. && docker-compose -f docker/docker-compose.yml build

up:
	cd .. && docker-compose -f docker/docker-compose.yml up -d

down:
	cd .. && docker-compose -f docker/docker-compose.yml down

logs:
	cd .. && docker-compose -f docker/docker-compose.yml logs -f

restart:
	cd .. && docker-compose -f docker/docker-compose.yml restart

clean:
	cd .. && docker-compose -f docker/docker-compose.yml down -v
	docker rmi $$(docker images -q logos-*) 2>/dev/null || true

dev:
	cd .. && docker-compose -f docker/docker-compose.yml up signaling

# Build portal first, then Docker
build-portal:
	cd ../portal && npm run build:portal
	cd .. && docker-compose -f docker/docker-compose.yml build portal

# Full production build
prod: build-portal build up

