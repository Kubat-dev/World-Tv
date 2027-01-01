FROM node:22-slim
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY package.json package-lock.json prisma.config.ts ./
COPY prisma ./prisma
RUN npm ci
COPY . .
RUN npm run build
ENV NODE_ENV=production
EXPOSE 3000
# Content already in the database, and everything edited in the admin panel, is kept.
CMD ["sh", "-c", "npm run db:migrate && npm run db:seed && exec npx next start -H 0.0.0.0"]
