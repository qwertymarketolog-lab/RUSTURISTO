FROM node:22-alpine
ENV NODE_ENV=production
WORKDIR /app
ENV DATABASE_URL=postgresql://build:build@localhost:5432/build
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund \
    && npm run prisma:validate \
    && npm prune --omit=dev --no-audit --no-fund
COPY src ./src
EXPOSE 4000
USER node
CMD ["node", "src/server.js"]
