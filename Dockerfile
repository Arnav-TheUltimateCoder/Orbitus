FROM node:20-slim

# Install system dependencies (GCC, python3, make, and g++)
RUN apt-get update && apt-get install -y \
    python3 \
    gcc \
    make \
    g++ \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /usr/src/app

COPY package*.json ./

# Install npm packages
RUN npm install

# Copy source repository
COPY . .

# Build the C attendance calculator module for Linux runtime
RUN npm run c:build

# Setup environment variables
ENV PORT=3000
ENV NODE_ENV=production

EXPOSE 3000

# Start server
CMD ["npm", "start"]
