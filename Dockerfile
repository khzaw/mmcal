# Stage 1: Build (output is static, so build natively; Bun's JIT crashes under Rosetta)
FROM --platform=$BUILDPLATFORM oven/bun:1.5.0-alpine AS builder
WORKDIR /app
COPY package.json bun.lock bunfig.toml ./
RUN bun install --frozen-lockfile
COPY . .
RUN bun run build

# Stage 2: Serve (~3MB static binary, no runtime deps)
FROM joseluisq/static-web-server:2-alpine
COPY --from=builder /app/dist /public
COPY sws.toml /etc/sws.toml
ENV SERVER_PORT=8080 \
    SERVER_ROOT=/public \
    SERVER_CONFIG_FILE=/etc/sws.toml \
    SERVER_LOG_LEVEL=warn \
    SERVER_COMPRESSION=true \
    SERVER_HEALTH=true
