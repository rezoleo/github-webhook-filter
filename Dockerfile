FROM node:26.12.1-alpine

WORKDIR /app

ENV NODE_ENV=production
# Listen on all interfaces so the server is reachable from outside the container
ENV HOST=0.0.0.0
ENV PORT=3000

COPY package*.json ./
RUN npm ci --omit dev
COPY src/* ./

# Run as the unprivileged user provided by the node image
USER node

EXPOSE 3000

# WEBHOOK_URL must be provided at runtime, e.g. `docker run -e WEBHOOK_URL=...`
CMD ["node", "/app/server.ts"]
