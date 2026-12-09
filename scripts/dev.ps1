# Avvia il portfolio in sviluppo su http://localhost:5173 (ricarica automatica a ogni salvataggio).
$ErrorActionPreference = 'Stop'
Set-Location (Join-Path $PSScriptRoot '..')
if (-not (Test-Path 'node_modules')) {
  Write-Host 'Installo le dipendenze (solo la prima volta)...'
  npm install
}
npm run dev
