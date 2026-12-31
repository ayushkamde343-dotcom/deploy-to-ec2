# Step 1: Base Image
FROM node:20-alpine AS base

# Step 2: Set Working Directory
WORKDIR /app

# Step 3: Copy Dependency Specifications
COPY package*.json ./

# Step 4: Install Production Dependencies
RUN npm ci --only=production

# Step 5: Copy Application Source Code
COPY . .

# Step 6: Expose Port
EXPOSE 3000

# Step 7: Define Healthcheck
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3000/api/health || exit 1

# Step 8: Set Environment and Start Command
ENV NODE_ENV=production
ENV PORT=3000

CMD ["npm", "start"]
