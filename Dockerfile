FROM node:23-alpine

WORKDIR /app
COPY . .

RUN npm install
RUN npm run build

# Default to product service, override with CMD in docker-compose
CMD ["npm", "run", "start:product"]
