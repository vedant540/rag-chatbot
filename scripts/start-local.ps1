$ErrorActionPreference = "Stop"

$Root = Resolve-Path (Join-Path $PSScriptRoot "..")
$BackendPort = 8000
$FrontendPort = 3000
$BackendUrl = "http://127.0.0.1:$BackendPort/health"
$FrontendUrl = "http://localhost:$FrontendPort"
$VenvPython = Join-Path $Root "venv\Scripts\python.exe"
$VenvActivate = Join-Path $Root "venv\Scripts\Activate.ps1"
$ApiDir = Join-Path $Root "apps\api"
$WebDir = Join-Path $Root "apps\web"
$LogDir = Join-Path $Root "logs"
$BackendLog = Join-Path $LogDir "backend.log"
$BackendErrorLog = Join-Path $LogDir "backend-error.log"
$FrontendLog = Join-Path $LogDir "frontend.log"
$FrontendErrorLog = Join-Path $LogDir "frontend-error.log"

function Write-Step {
    param([string] $Message)
    Write-Host "[RAG] $Message" -ForegroundColor Cyan
}

function Write-Warn {
    param([string] $Message)
    Write-Host "[RAG] $Message" -ForegroundColor Yellow
}

function Test-Port {
    param(
        [string] $HostName,
        [int] $Port
    )

    $client = [System.Net.Sockets.TcpClient]::new()
    try {
        $result = $client.BeginConnect($HostName, $Port, $null, $null)
        if (-not $result.AsyncWaitHandle.WaitOne(500)) {
            return $false
        }
        $client.EndConnect($result)
        return $true
    }
    catch {
        return $false
    }
    finally {
        $client.Close()
    }
}

function Wait-Http {
    param(
        [string] $Url,
        [int] $TimeoutSeconds = 60
    )

    $deadline = (Get-Date).AddSeconds($TimeoutSeconds)
    while ((Get-Date) -lt $deadline) {
        try {
            $response = Invoke-WebRequest -Uri $Url -UseBasicParsing -TimeoutSec 3
            if ($response.StatusCode -ge 200 -and $response.StatusCode -lt 500) {
                return $true
            }
        }
        catch {
            Start-Sleep -Seconds 1
        }
    }
    return $false
}

Write-Host ""
Write-Step "Starting local RAG chatbot demo"
Write-Step "Repository: $Root"

if (-not (Test-Path $VenvPython)) {
    throw "Python virtual environment not found at $VenvPython. Create it first with python -m venv venv and install requirements."
}

if (-not (Test-Path $VenvActivate)) {
    throw "Virtual environment activation script not found at $VenvActivate."
}

if (-not (Get-Command npm.cmd -ErrorAction SilentlyContinue)) {
    throw "npm.cmd was not found on PATH. Install Node.js or open this script from a shell where npm is available."
}

New-Item -ItemType Directory -Force -Path $LogDir | Out-Null
. $VenvActivate
Write-Step "Virtual environment activated"

if (Test-Port -HostName "127.0.0.1" -Port $BackendPort) {
    Write-Warn "Backend port $BackendPort is already in use; not launching another backend."
}
else {
    Write-Step "Launching FastAPI backend on http://127.0.0.1:$BackendPort"
    Start-Process `
        -FilePath $VenvPython `
        -ArgumentList @(
            "-m", "uvicorn",
            "app.main:app",
            "--app-dir", $ApiDir,
            "--host", "127.0.0.1",
            "--port", "$BackendPort"
        ) `
        -WorkingDirectory $Root `
        -RedirectStandardOutput $BackendLog `
        -RedirectStandardError $BackendErrorLog `
        -WindowStyle Hidden
}

if (Wait-Http -Url $BackendUrl -TimeoutSeconds 90) {
    Write-Step "Backend ready: $BackendUrl"
}
else {
    Write-Warn "Backend did not report ready within 90 seconds. See $BackendLog"
}

if (Test-Port -HostName "127.0.0.1" -Port $FrontendPort) {
    Write-Warn "Frontend port $FrontendPort is already in use; not launching another frontend."
}
else {
    Write-Step "Launching Next.js frontend on $FrontendUrl"
    Start-Process `
        -FilePath "npm.cmd" `
        -ArgumentList @(
            "run", "dev", "--",
            "--hostname", "127.0.0.1",
            "--port", "$FrontendPort"
        ) `
        -WorkingDirectory $WebDir `
        -RedirectStandardOutput $FrontendLog `
        -RedirectStandardError $FrontendErrorLog `
        -WindowStyle Hidden
}

if (Wait-Http -Url $FrontendUrl -TimeoutSeconds 120) {
    Write-Step "Frontend ready: $FrontendUrl"
    Write-Step "Opening browser"
    Start-Process $FrontendUrl
}
else {
    Write-Warn "Frontend did not report ready within 120 seconds. See $FrontendLog"
}

Write-Host ""
Write-Step "Startup complete"
Write-Host "Backend log:        $BackendLog"
Write-Host "Backend error log:  $BackendErrorLog"
Write-Host "Frontend log:       $FrontendLog"
Write-Host "Frontend error log: $FrontendErrorLog"
Write-Host ""
Write-Host "You can close this window. Servers keep running in the background." -ForegroundColor DarkGray
Start-Sleep -Seconds 4
