# ==============================================================================
# ACG Stage Hub — Pure Cloud Multi-Stage Build (Slot 5: web-mmd + AIRI)
# Zero local node_modules required; all upstream builds run in the cloud.
# ==============================================================================

# --- Stage 1: Build culdo/web-mmd (static export) ---
FROM node:22-slim AS web-mmd-builder
RUN apt-get update && apt-get install -y --no-install-recommends git ca-certificates && rm -rf /var/lib/apt/lists/*
WORKDIR /src
RUN git clone --depth 1 https://github.com/culdo/web-mmd.git web-mmd
WORKDIR /src/web-mmd
RUN npm install --no-audit --no-fund && npm run build

# --- Stage 2: Build moeru-ai/airi (@proj-airi/stage-web static SPA) ---
FROM node:22-slim AS airi-builder
RUN apt-get update && apt-get install -y --no-install-recommends git ca-certificates && rm -rf /var/lib/apt/lists/*
RUN corepack enable && corepack prepare pnpm@latest --activate
WORKDIR /src
RUN git clone --depth 1 https://github.com/moeru-ai/airi.git airi
WORKDIR /src/airi
RUN pnpm install --filter @proj-airi/stage-web... --no-frozen-lockfile \
 && pnpm --filter @proj-airi/stage-web exec vite build --base=/airi/

# --- Stage 3: Minimal Node 22 Runtime Gateway ---
FROM node:22-slim AS runtime
WORKDIR /app
COPY package.json server.mjs ./
COPY public ./public
COPY --from=web-mmd-builder /src/web-mmd/out ./dist/mmd
COPY --from=airi-builder /src/airi/apps/stage-web/dist ./dist/airi
ENV NODE_ENV=production
ENV PORT=8080
EXPOSE 8080
CMD ["node", "server.mjs"]
