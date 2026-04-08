FROM node:20-alpine AS builder
WORKDIR /app
RUN sed -i 's/dl-cdn.alpinelinux.org/mirrors.tencent.com/g' /etc/apk/repositories
RUN apk add --no-cache python3 make g++
COPY package*.json ./
RUN npm config set registry https://registry.npmmirror.com && npm ci
COPY . .
RUN npm run build

FROM node:20-alpine
RUN sed -i 's/dl-cdn.alpinelinux.org/mirrors.tencent.com/g' /etc/apk/repositories
RUN apk add --no-cache python3 make g++
WORKDIR /app
COPY package*.json ./
RUN npm config set registry https://registry.npmmirror.com && npm ci --omit=dev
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
