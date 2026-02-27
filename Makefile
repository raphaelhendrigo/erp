.PHONY: install up down migrate seed test lint e2e

install:
	npm install

up:
	docker compose up --build

down:
	docker compose down -v

migrate:
	npm run prisma:migrate

seed:
	npm run prisma:seed

lint:
	npm run lint

test:
	npm run test

e2e:
	npm run test:e2e
