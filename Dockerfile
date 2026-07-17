FROM node:20-alpine

ENV PORT=3000

WORKDIR /app

COPY package*.json ./

RUN npm ci

COPY . .

EXPOSE 3000

ENTRYPOINT ["npx", "tsx", "app.ts"]
