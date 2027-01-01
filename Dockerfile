# Stage 1: Build React + Vite frontend
FROM node:22-alpine AS frontend-builder
WORKDIR /app/frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

# Stage 2: Build pure-Go static binary embedding frontend/dist
FROM golang:1.26-alpine AS backend-builder
WORKDIR /app/backend
COPY backend/go.mod backend/go.sum ./
RUN go mod download
COPY backend/ ./
RUN rm -rf web/dist/*
COPY --from=frontend-builder /app/frontend/dist ./web/dist
RUN CGO_ENABLED=0 GOOS=linux go build -ldflags="-s -w" -o /god-level-tracker .

# Stage 3: Minimal runtime image compatible with Docker Compose volumes & Heroku non-root UID
FROM alpine:3.21
RUN apk add --no-cache ca-certificates wget && adduser -D -u 10001 appuser
WORKDIR /app
COPY --from=backend-builder /god-level-tracker /app/god-level-tracker
RUN mkdir -p /app/data && chmod 777 /app/data

USER appuser
ENV PORT=8080
ENV DB_PATH=/app/data/learning.db
EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1:${PORT:-8080}/api/health || exit 1

ENTRYPOINT ["/app/god-level-tracker"]
