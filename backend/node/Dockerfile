FROM node:22.19.0-alpine

WORKDIR /app

# Dependencias del sistema para sharp
RUN apk add --no-cache python3 make g++

COPY package*.json ./
RUN npm ci --only=production

COPY . .

EXPOSE 3001 3002

CMD ["node", "index.js"]