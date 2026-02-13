# Etapa 1: Build da aplicação
FROM maven:3.9.6-eclipse-temurin-21 AS build
WORKDIR /app

# Copia apenas os arquivos necessários primeiro (melhor cache)
COPY pom.xml ./
COPY .mvn .mvn
COPY mvnw ./
COPY mvnw.cmd ./

# Baixa dependências (cache)
RUN mvn -B dependency:go-offline

# Copia o restante do código
COPY src ./src

# Build da aplicação
RUN mvn -B clean package -DskipTests

# Etapa 2: Runtime
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app

# Copia o JAR construído
COPY --from=build /app/target/*.jar app.jar

# Render/containers normalmente esperam 8080
EXPOSE 8080

# Inicia a aplicação
ENTRYPOINT ["java", "-jar", "app.jar"]