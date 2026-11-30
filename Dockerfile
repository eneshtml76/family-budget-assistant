FROM mcr.microsoft.com/dotnet/sdk:11.0 AS build
WORKDIR /src

COPY backend/BudgetApi/BudgetApi.csproj backend/BudgetApi/
RUN dotnet restore backend/BudgetApi/BudgetApi.csproj

COPY backend/BudgetApi/ backend/BudgetApi/
RUN dotnet publish backend/BudgetApi/BudgetApi.csproj \
    --configuration Release \
    --no-restore \
    --output /app/publish

FROM mcr.microsoft.com/dotnet/aspnet:11.0 AS runtime
WORKDIR /app
COPY --from=build /app/publish .

ENV ASPNETCORE_HTTP_PORTS=8080
ENV BUDGET_DB_PATH=/data/budget.db
EXPOSE 8080

ENTRYPOINT ["sh", "-c", "dotnet BudgetApi.dll --urls http://0.0.0.0:${PORT:-8080}"]
