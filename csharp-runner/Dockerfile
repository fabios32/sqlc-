# C#-Dienst als Container (z. B. für Render). Baut mit dem .NET-SDK, läuft mit der schlanken Laufzeit.
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY CSharpRunner.csproj ./
RUN dotnet restore
COPY . .
RUN dotnet publish -c Release -o /app --no-restore

FROM mcr.microsoft.com/dotnet/runtime:10.0
# Referenz-Assemblies, gegen die der Code der Lernenden übersetzt wird
COPY --from=build /usr/share/dotnet/packs/Microsoft.NETCore.App.Ref /usr/share/dotnet/packs/Microsoft.NETCore.App.Ref
WORKDIR /app
COPY --from=build /app .
ENV DOTNET_CLI_TELEMETRY_OPTOUT=1 \
    DOTNET_NOLOGO=1 \
    PORT=8080
# Ohne Root-Rechte ausführen (Benutzer "app" ist im offiziellen Image vorhanden)
USER $APP_UID
EXPOSE 8080
CMD ["dotnet", "CSharpRunner.dll", "http"]
