# Database Setup Script for Coin Toss Game
# This script helps set up the PostgreSQL database

Write-Host "=== Coin Toss Game - Database Setup ===" -ForegroundColor Cyan
Write-Host ""

# Check if .env file exists
if (-not (Test-Path .env)) {
    Write-Host "Error: .env file not found!" -ForegroundColor Red
    Write-Host "Please create .env file first with DATABASE_URL" -ForegroundColor Yellow
    exit 1
}

Write-Host "Step 1: Checking PostgreSQL connection..." -ForegroundColor Yellow

# Try to run migration (this will also test the connection)
Write-Host ""
Write-Host "Step 2: Running database migration..." -ForegroundColor Yellow
Write-Host "This will create all necessary tables." -ForegroundColor Gray
Write-Host ""

npm run db:migrate

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "✓ Database setup completed successfully!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Next steps:" -ForegroundColor Cyan
    Write-Host "1. Update SMTP settings in .env file" -ForegroundColor White
    Write-Host "2. Generate a strong JWT_SECRET" -ForegroundColor White
    Write-Host "3. Run 'npm run dev' to start the development server" -ForegroundColor White
} else {
    Write-Host ""
    Write-Host "✗ Database setup failed!" -ForegroundColor Red
    Write-Host ""
    Write-Host "Common issues:" -ForegroundColor Yellow
    Write-Host "1. PostgreSQL is not running - Start the PostgreSQL service" -ForegroundColor White
    Write-Host "2. Database doesn't exist - Create it manually: CREATE DATABASE coin_toss_game;" -ForegroundColor White
    Write-Host "3. Wrong credentials - Check DATABASE_URL in .env file" -ForegroundColor White
    Write-Host "4. PostgreSQL not installed - Download from https://www.postgresql.org/download/windows/" -ForegroundColor White
}
