# Build the API, then ship only what it needs to run.
FROM node:22-alpine AS deps
WORKDIR /app
RUN apk add --no-cache openssl
COPY package.json package-lock.json* ./
COPY apps/api/package.json apps/api/
COPY packages/shared-types/package.json packages/shared-types/
COPY packages/content/package.json packages/content/
COPY apps/web/package.json apps/web/
RUN npm ci --workspace @selam/api --workspace @selam/shared-types --workspace @selam/content --include-workspace-root

FROM deps AS build
WORKDIR /app
COPY apps/api apps/api
COPY packages/shared-types packages/shared-types
COPY packages/content packages/content
RUN cd apps/api && npx prisma generate && cd /app \
  && npm run build --workspace @selam/api

FROM node:22-alpine AS runtime
WORKDIR /app
RUN apk add --no-cache openssl su-exec tini
ENV NODE_ENV=production
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/apps/api/dist ./apps/api/dist
COPY --from=build /app/apps/api/package.json ./apps/api/package.json
COPY --from=build /app/apps/api/prisma ./apps/api/prisma
COPY --from=build /app/apps/api/prisma.config.ts ./apps/api/prisma.config.ts
COPY --from=build /app/packages/shared-types ./packages/shared-types
COPY --from=build /app/packages/content ./packages/content
# Uploaded media; mount a volume here so files survive redeploys.
RUN mkdir -p /app/apps/api/uploads && chown node /app/apps/api/uploads
WORKDIR /app/apps/api

# The entrypoint fixes the upload folder's owner, then runs as the node user.
COPY infrastructure/docker/api-entrypoint.sh /usr/local/bin/api-entrypoint
RUN chmod +x /usr/local/bin/api-entrypoint
EXPOSE 4000
ENTRYPOINT ["/sbin/tini", "--", "api-entrypoint"]
# Migrations and first-run setup finish before the server starts, so a deploy
# never serves an old schema or an empty site.
CMD ["sh", "-c", "npx prisma migrate deploy && node dist/apps/api/prisma/bootstrap.js && exec node dist/apps/api/src/main.js"]
