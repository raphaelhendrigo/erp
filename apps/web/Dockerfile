FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
COPY apps/web/package.json apps/web/
COPY apps/api/package.json apps/api/
COPY packages/shared/package.json packages/shared/
COPY packages/ui/package.json packages/ui/

RUN npm install

COPY . .

RUN npm run build -w @suas/web

EXPOSE 3000

CMD ["npm", "run", "start", "-w", "@suas/web"]
