# Stage 1: Build React + Vite production bundle
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .

ARG VITE_API_BASE_URL=/api/v1
ARG VITE_USE_LOCAL_DEMO_DATA=false
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL
ENV VITE_USE_LOCAL_DEMO_DATA=$VITE_USE_LOCAL_DEMO_DATA

RUN npm run build

# Stage 2: Serve with Nginx + API reverse proxy
FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
