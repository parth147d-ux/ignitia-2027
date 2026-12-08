# One-command launcher for IGNITIA '26 Web Application
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$fallbackNode = "C:\Users\Parth\aria analyst\.tools\node-v26.13.1-win-x64"

if (-not (Get-Command node -ErrorAction SilentlyContinue) -and (Test-Path $fallbackNode)) {
    $env:PATH = "$fallbackNode;$env:PATH"
}

Push-Location $scriptDir
try {
    if (-not (Test-Path "prisma\dev.db")) {
        Write-Host "Initializing SQLite database..." -ForegroundColor Yellow
        .\node_modules\.bin\prisma.cmd db push
        npm.cmd run db:seed
    }
    Write-Host "Starting IGNITIA '26 at http://localhost:3000 ..." -ForegroundColor Cyan
    npm.cmd run dev
} finally {
    Pop-Location
}
# start using 
'''
cd C:\Users\Parth\ignitia-web
.\start-ignitia.ps1

'''
