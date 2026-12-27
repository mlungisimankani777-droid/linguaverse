# LinguaVerse — production image (zero runtime dependencies).
FROM node:22-alpine

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=8080
# Where the JSON store lives. Mount a persistent volume here for durable data.
ENV DATA_DIR=/app/data

COPY package.json ./
COPY server ./server
COPY public ./public

RUN mkdir -p /app/data

EXPOSE 8080

CMD ["node", "server/server.js"]
