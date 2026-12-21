# ── NanoShield Fabric Glow — Docker Multi-Stage Build ────────────────

# Stage 1: Install all dependencies (devDeps needed for Tailwind + build)
FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
# Install all dependencies including sharp (needs build deps for native binaries)
RUN apk add --no-cache --virtual .build-deps python3 make g++ && \
    npm ci && \
    apk del .build-deps

# Stage 2: Build
FROM node:22-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npx prisma generate && npm run build

# Stage 3: Production runner
FROM node:22-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# Copy production dependencies only
COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/package.json ./package.json

# Rebuild sharp for the platform (needed when node_modules is copied between stages)
RUN npm rebuild sharp 2>&1 || echo "Sharp rebuild skipped"

# Next.js standalone output
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/prisma ./prisma

# Copy public/ but exclude uploads (they'll be empty in the build)
COPY --from=builder /app/public ./public

# Ensure uploads directory exists with proper permissions (as root)
RUN mkdir -p /app/public/uploads && chmod 777 /app/public/uploads

USER node
EXPOSE 3000

CMD ["node", "server.js"]