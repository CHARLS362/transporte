# Copia las skills de .agents/skills (fuente única; Codex y Antigravity la leen directamente)
# a .claude/skills (donde Claude Code las carga automáticamente).
# Uso: powershell -ExecutionPolicy Bypass -File scripts/sync-skills.ps1

$ErrorActionPreference = 'Stop'
$root   = Split-Path -Parent $PSScriptRoot
$source = Join-Path $root '.agents\skills'
$target = Join-Path $root '.claude\skills'

if (-not (Test-Path $source)) { throw "No existe $source" }

if (Test-Path $target) { Remove-Item -Recurse -Force $target }
New-Item -ItemType Directory -Force $target | Out-Null

Get-ChildItem -Directory $source | ForEach-Object {
    Copy-Item -Recurse $_.FullName (Join-Path $target $_.Name)
    Write-Host "Sincronizada: $($_.Name)"
}
