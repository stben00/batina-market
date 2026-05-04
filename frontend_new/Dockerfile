# =============== BUILD ===============
FROM --platform=linux/amd64 node:18-alpine AS build

ARG API_URL
ENV REACT_APP_API_URL=${API_URL}

WORKDIR /app

COPY package-*.json .
COPY tsconfig.json .

# Кеш npm
RUN --mount=type=cache,target=/root/.npm npm ci

COPY src ./src
COPY public ./public

RUN npm run build

# =============== TEST ===============
FROM --platform=linux/amd64 node:18-alpine AS web-test

WORKDIR /app

COPY package*.json ./
COPY tsconfig.json ./
RUN --mount=type=cache,target=/root/.npm npm ci

COPY .prettierrc ./
COPY .eslintrc.json ./
COPY src ./src

RUN npm run lint && npm run format:check

# =============== PROD ===============
FROM --platform=linux/amd64 node:18-alpine AS prod

WORKDIR /app

COPY --from=build /app/.next/standalone ./
COPY --from=build /app/public ./public
COPY --from=build /app/.next/static ./.next/static

CMD ["node", "server.js"]

