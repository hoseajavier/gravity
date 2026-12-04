param([ValidateSet('start', 'stop', 'status')][string]$Action = 'status')
$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path $PSScriptRoot -Parent
$pgCtl = 'C:/Program Files/PostgreSQL/18/bin/pg_ctl.exe'
if (!(Test-Path $pgCtl)) { throw 'PostgreSQL 18 tidak ditemukan. Sesuaikan path pg_ctl pada scripts/db-local.ps1.' }
$dataPath = Join-Path $projectRoot '.local/postgres'
if (!(Test-Path $dataPath)) { throw 'Cluster lokal belum dibuat. Gunakan Docker sesuai README atau inisialisasi PostgreSQL lokal terlebih dahulu.' }
switch ($Action) {
  'start' {
    & $pgCtl -D $dataPath status *> $null
    if ($LASTEXITCODE -eq 0) { Write-Output 'PostgreSQL Gravity sudah berjalan.'; exit 0 }
    & $pgCtl -D $dataPath -l (Join-Path $projectRoot '.local/postgres.log') -o '-h 127.0.0.1 -p 5433' -w start
  }
  'stop' { & $pgCtl -D $dataPath -m fast -w stop }
  'status' { & $pgCtl -D $dataPath status }
}
exit $LASTEXITCODE
