FROM node:24-alpine AS deps
WORKDIR /app
RUN corepack enable
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

FROM node:24-alpine AS builder
WORKDIR /app
RUN corepack enable
COPY --from=deps /app/node_modules ./node_modules
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml next.config.ts tsconfig.json ./
COPY src ./src
COPY public ./public
ARG NEXT_PUBLIC_SITE_URL
ARG NEXT_PUBLIC_ADMIN_HOST
ARG NEXT_PUBLIC_ACCOUNT_HOST
ARG NEXT_PUBLIC_SUPABASE_URL
ARG NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
ARG NEXT_PUBLIC_TURNSTILE_SITE_KEY
ARG NEXT_PUBLIC_GOOGLE_SIGN_IN=false
ENV NEXT_TELEMETRY_DISABLED=1
RUN pnpm build
# Both receipt and certificate PDF routes read this font at runtime.
RUN mkdir -p .next/standalone/node_modules/@fontsource/outfit/files && \
    cp node_modules/@fontsource/outfit/files/outfit-latin-400-normal.woff .next/standalone/node_modules/@fontsource/outfit/files/

FROM node:24-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
RUN addgroup -S nodejs && adduser -S nextjs -G nodejs
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY scripts/reminders.mjs ./scripts/reminders.mjs
RUN mkdir -p .next/cache && chown nextjs:nodejs .next .next/cache && test -r node_modules/@fontsource/outfit/files/outfit-latin-400-normal.woff
USER nextjs
EXPOSE 3000
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
CMD ["node", "server.js"]
