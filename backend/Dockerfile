# ─── Stage 1: Build ───────────────────────────────────────────────────────────
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package files and tsconfig
COPY package*.json ./
COPY tsconfig.json ./

# Install ALL dependencies (devDeps needed for tsc + @types/*). --ignore-scripts: the
# `postinstall` hook runs `prisma generate` before the schema is copied; it runs explicitly below.
RUN npm ci --ignore-scripts

# Copy Prisma schema first so we can generate the client
# Prisma 7 reads the datasource URL from the config (needed by `prisma migrate deploy`);
COPY prisma/ ./prisma/
COPY prisma.config.ts ./

# Generate Prisma client (creates @prisma/client types)
RUN npx prisma generate

# Copy the rest of the source
COPY src/ ./src/

# Compile TypeScript → JavaScript
RUN npm run build


# ─── Stage 2: Production ──────────────────────────────────────────────────────
FROM node:20-alpine AS production

ENV NODE_ENV=production

# Create a non-root user for security
RUN addgroup -S appgroup && adduser -S appuser -G appgroup

WORKDIR /app

COPY package*.json ./

# Install only production dependencies. --ignore-scripts: the `postinstall` hook runs
# `prisma generate`, but the Prisma CLI is a devDependency; the client is copied from
# the builder stage below instead.
RUN npm ci --omit=dev --ignore-scripts && npm cache clean --force

# Prisma schema + the client generated in the builder stage
COPY prisma/ ./prisma/
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma

# Copy compiled JS from builder
COPY --from=builder /app/dist ./dist

# uploads/ must exist before the chown so a mounted volume inherits appuser ownership
RUN mkdir -p /app/uploads && chown -R appuser:appgroup /app

USER appuser

EXPOSE 5000

HEALTHCHECK --interval=30s --timeout=10s --start-period=15s --retries=3 \
  CMD wget -qO- http://localhost:5000/health || exit 1

CMD ["node", "dist/server.js"]