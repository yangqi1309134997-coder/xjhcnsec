FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY server ./server
COPY --from=builder /app/dist ./dist
COPY public ./public

RUN mkdir -p data uploads

EXPOSE 3001

ENV NODE_ENV=production
ENV PORT=3001
ENV DB_PATH=./data/hcnsec.db
ENV UPLOAD_DIR=./uploads

CMD ["node", "server/index.js"]
