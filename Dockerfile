# Compiles the web + admin production bundles. docker-compose mounts host folders over the
# dist output dirs, so `npm run build` writes straight to the server paths the API serves.
FROM node:20-slim
WORKDIR /app
COPY package.json package-lock.json ./
COPY packages ./packages
COPY apps ./apps
RUN npm ci --no-audit --no-fund
CMD ["npm", "run", "build"]
