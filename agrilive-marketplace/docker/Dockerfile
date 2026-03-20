# ---- Build stage ----
FROM eclipse-temurin:17-jdk-alpine AS builder
WORKDIR /build

COPY pom.xml .
COPY src ./src

RUN apk add --no-cache maven && mvn clean package -DskipTests -q

# ---- Runtime stage ----
FROM eclipse-temurin:17-jre-alpine
LABEL maintainer="AgriLive Team <dev@agrilive.com>"

RUN addgroup -S agrilive && adduser -S agrilive -G agrilive

WORKDIR /app

COPY --from=builder /build/target/agrilive-marketplace-*.jar app.jar
RUN mkdir -p uploads && chown -R agrilive:agrilive /app

USER agrilive

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=10s --start-period=60s --retries=3 \
  CMD wget -qO- http://localhost:8080/actuator/health || exit 1

ENTRYPOINT ["java", \
  "-XX:+UseContainerSupport", \
  "-XX:MaxRAMPercentage=75.0", \
  "-Djava.security.egd=file:/dev/./urandom", \
  "-jar", "app.jar"]
