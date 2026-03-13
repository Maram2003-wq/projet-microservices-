# Script pour demarrer tous les microservices

$services = @(
    @{ name = "user-service"; port = 3001; path = ".\user-service" },
    @{ name = "post-service"; port = 3002; path = ".\post-service" },
    @{ name = "story-service"; port = 3003; path = ".\story-service" },
    @{ name = "comment-service"; port = 3004; path = ".\comment-service" },
    @{ name = "like-service"; port = 3005; path = ".\like-service" },
    @{ name = "bff-gateway"; port = 3000; path = ".\bff-web" }
)

foreach ($service in $services) {
    Write-Host "Lancement $($service.name) sur le port $($service.port)..." -ForegroundColor Yellow
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$($service.path)'; npm run dev"
    Start-Sleep -Milliseconds 500
}
