FROM node:20-alpine AS base

RUN apk add --no-cache libc6-compat
WORKDIR /app

FROM base AS dependencies

COPY package.json package-lock.json ./
RUN npm ci --include=dev

FROM base AS builder

COPY --from=dependencies /app/node_modules ./node_modules
COPY . .

RUN npm run build

RUN npm prune --production && \
    npm install --save-prod prisma tsx

FROM base AS production

ENV NODE_ENV=production
ENV PORT=4001

RUN apk add --no-cache postgresql-client

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nestjs

COPY --from=builder --chown=nestjs:nodejs /app/node_modules ./node_modules
COPY --from=builder --chown=nestjs:nodejs /app/dist ./dist
COPY --from=builder --chown=nestjs:nodejs /app/package.json /app/package-lock.json ./
COPY --from=builder --chown=nestjs:nodejs /app/prisma ./prisma
COPY --from=builder --chown=nestjs:nodejs /app/prisma.config.js ./prisma.config.js
COPY --from=builder --chown=nestjs:nodejs /app/generated ./generated
COPY --from=builder --chown=nestjs:nodejs /app/scripts ./scripts

RUN mkdir -p ./src/generated && \
    chown -R nestjs:nodejs ./src && \
    chmod +x ./scripts/start.sh

USER nestjs

EXPOSE 4001

HEALTHCHECK --interval=30s --timeout=3s --start-period=40s --retries=3 \
  CMD node -e "require('http').get('http://localhost:4001', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})"

CMD ["./scripts/start.sh"]
