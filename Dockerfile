# Stage 1: Dependencies
FROM node:latest AS deps
WORKDIR /app
COPY package.json yarn.lock* ./
COPY prisma ./prisma
RUN yarn install --frozen-lockfile

# Stage 2: Builder
FROM node:latest AS builder
WORKDIR /app

# Accept build argument for DATABASE_URL
ARG DATABASE_URL
ENV DATABASE_URL=${DATABASE_URL:-mysql://admin:stinSG2025@database:3306/mydatabase}

# Copy node_modules from deps stage
COPY --from=deps /app/node_modules ./node_modules

# Copy source code
COPY . .

# Generate Prisma Client
RUN yarn db:generate

# Build Next.js application
RUN yarn build

# Prune dependencies for production
RUN yarn install --production --frozen-lockfile

# Stage 3: Runtime
FROM node:latest AS runtime
WORKDIR /app

# Copy package.json and yarn.lock
COPY package.json yarn.lock ./

# Copy prisma schema and migrations
COPY prisma ./prisma

# Install production dependencies from builder stage
COPY --from=builder /app/node_modules ./node_modules

# Copy .next build output and public directory from builder
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public

# Copy environment configuration
COPY next.config.ts ./

# Create non-root user for security
RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 --ingroup nodejs nextjs

# Change ownership to nextjs user
RUN chown -R nextjs:nodejs /app

# Switch to nextjs user
USER nextjs

# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD wget --quiet --tries=1 --spider http://localhost:3000/api/health || exit 1

# Start Next.js production server
CMD ["yarn", "start"]
