# Stage 1: Build React + Vite production bundle
FROM node:22-alpine AS frontend-build
WORKDIR /frontend
COPY react-app/package*.json ./
RUN npm ci
COPY react-app/ ./

ARG VITE_API_BASE_URL=/api/v1
ARG VITE_USE_LOCAL_DEMO_DATA=false
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL
ENV VITE_USE_LOCAL_DEMO_DATA=$VITE_USE_LOCAL_DEMO_DATA

RUN npm run build

# Stage 2: Build Spring Boot JAR with bundled React frontend static assets
FROM maven:3.9-eclipse-temurin-21-alpine AS backend-build
WORKDIR /backend
COPY backend/pom.xml ./
RUN mvn dependency:go-offline -B
COPY backend/src ./src
COPY --from=frontend-build /frontend/dist ./src/main/resources/static
RUN mvn clean package -DskipTests -B

# Stage 3: Single runtime container serving both React SPA and Spring Boot API
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY --from=backend-build /backend/target/*.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
