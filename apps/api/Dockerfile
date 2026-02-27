FROM node:20-bookworm-slim

WORKDIR /app

RUN apt-get update -y && apt-get install -y openssl && rm -rf /var/lib/apt/lists/*

COPY package*.json ./
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
COPY packages/shared/package.json packages/shared/
COPY packages/ui/package.json packages/ui/

RUN npm install

COPY . .

RUN npm run prisma:generate -w @suas/api && npm run build -w @suas/api

EXPOSE 3001

CMD ["npm", "run", "start:prod", "-w", "@suas/api"]
