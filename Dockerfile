
# Build stage
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build

WORKDIR /src

COPY ["BrowserMusicPlayer.csproj", "./"]

RUN dotnet restore "BrowserMusicPlayer.csproj"

COPY . .

RUN dotnet publish "BrowserMusicPlayer.csproj" \
    -c Release \
    -o /app/publish \
    /p:UseAppHost=false

# Runtime stage
FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS final

WORKDIR /app

ENV ASPNETCORE_HTTP_PORTS=8080

EXPOSE 8080

COPY --from=build /app/publish .

ENTRYPOINT ["dotnet", "BrowserMusicPlayer.dll"]
