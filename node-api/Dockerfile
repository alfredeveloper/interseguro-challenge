FROM node:20-alpine
WORKDIR /app
COPY package*.json ./

# Cambia npm ci por npm install --omit=dev
RUN npm install --omit=dev

COPY src/ ./src/
EXPOSE 3000
CMD ["node", "src/index.js"]