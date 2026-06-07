FROM node:20-alpine AS dependencies

WORKDIR /app
COPY package*.json ./
RUN npm install

FROM dependencies AS build

WORKDIR /app
COPY . .
RUN npm run build

FROM node:20-alpine AS runner

WORKDIR /app
ENV NODE_ENV=production

COPY package*.json ./
RUN npm install --omit=dev && npm cache clean --force

COPY --from=build /app/dist ./dist
COPY --from=build /app/seed_vehicles.json ./seed_vehicles.json

EXPOSE 3000

CMD ["node", "dist/main.js"]
