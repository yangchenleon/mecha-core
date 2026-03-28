FROM node:20-alpine

WORKDIR /app

COPY package*.json ./

# Config npm mirror
RUN npm config set registry https://registry.npmmirror.com/

# Install dependencies
RUN npm ci

EXPOSE 3000

# Start the application in development mode
CMD ["npm", "run", "dev"]
