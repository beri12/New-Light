# Build the API, then ship only what it needs to run.
FROM node:22-alpine AS deps
WORKDIR /app
RUN apk add --no-cache openssl
COPY package.json package-lock.json* ./
COPY apps/api/package.json apps/api/
COPY packages/shared-types/package.json packages/shared-types/
COPY apps/web/package.json apps/web/
RUN npm ci --workspace @selam/api --workspace @selam/shared-types --include-workspace-root

FROM deps AS build
WORKDIR /app
COPY apps/api apps/api
COPY packages/shared-types packages/shared-types
RUN npx prisma generate --schema apps/api/prisma/schema.prisma \
  && npm run build --workspace @selam/api

FROM node:22-alpine AS runtime
WORKDIR /app
RUN apk add --no-cache openssl tini
ENV NODE_ENV=production
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/apps/api/dist ./apps/api/dist
COPY --from=build /app/apps/api/package.json ./apps/api/package.json
COPY --from=build /app/apps/api/prisma ./apps/api/prisma
COPY --from=build /app/packages/shared-types ./packages/shared-types

# Run as the node user rather than root.
USER node
EXPOSE 4000
ENTRYPOINT ["/sbin/tini", "--"]
# Migrations run before the server starts, so a deploy never serves an old schema.
CMD ["sh", "-c", "npx prisma migrate deploy --schema apps/api/prisma/schema.prisma && node apps/api/dist/main.js"]
