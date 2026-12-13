param(
 [Parameter(Mandatory=$true)][string]$Source,
 [Parameter(Mandatory=$true)][ValidatePattern('^[a-z][a-z0-9-]{1,47}$')][string]$Id,
 [string]$Output='web-desktop-build',
 [switch]$CargoSmoke
)
$ErrorActionPreference='Stop'
if ($env:OS -ne 'Windows_NT' -or [Runtime.InteropServices.RuntimeInformation]::OSArchitecture.ToString() -ne 'X64') { throw 'Windows x64 obrigatório.' }
$sourcePath=(Resolve-Path -LiteralPath $Source).Path
$outPath=[IO.Path]::GetFullPath($Output)
if (Test-Path -LiteralPath $outPath) { throw 'Escolha uma pasta de saída nova.' }
$version='45.7.0'
$asset="electron-v$version-win32-x64.zip"
$base="https://github.com/electron/electron/releases/download/v$version"
New-Item -ItemType Directory -Path $outPath | Out-Null
$runtimeZip=Join-Path $outPath $asset
$checks=Join-Path $outPath 'SHASUMS256.txt'
Invoke-WebRequest -Uri "$base/$asset" -OutFile $runtimeZip
Invoke-WebRequest -Uri "$base/SHASUMS256.txt" -OutFile $checks
$line=@(Get-Content -LiteralPath $checks | Where-Object { $_ -match ("^[a-fA-F0-9]{64}\s+\*?"+[regex]::Escape($asset)+"$") })
if ($line.Count -ne 1) { throw 'Checksum oficial do Electron ausente.' }
$expected=($line[0] -split '\s+')[0]
if ((Get-FileHash -LiteralPath $runtimeZip -Algorithm SHA256).Hash -ne $expected) { throw 'Checksum do runtime divergente.' }
$runtime=Join-Path $outPath 'portable'
Expand-Archive -LiteralPath $runtimeZip -DestinationPath $runtime
$appDir=Join-Path $runtime 'resources/app'
& node (Join-Path $PSScriptRoot 'prepare-web-desktop.mjs') $sourcePath $Id $appDir
if ($LASTEXITCODE -ne 0) { throw 'Falha na preparação do app.' }
$exe=Join-Path $runtime "$Id.exe"
Move-Item -LiteralPath (Join-Path $runtime 'electron.exe') -Destination $exe
$delivery=Join-Path $outPath 'delivery'
New-Item -ItemType Directory -Path $delivery | Out-Null
$env:JARVIS_DESKTOP_REPORT=Join-Path $delivery 'desktop-smoke.json'
$env:JARVIS_DESKTOP_PROFILE=Join-Path $outPath 'smoke-profile'
New-Item -ItemType Directory -Path $env:JARVIS_DESKTOP_PROFILE | Out-Null
$argsList=@('--jarvis-smoke')
if ($CargoSmoke) { $argsList+= '--jarvis-cargo-smoke' }
if ($env:GITHUB_ACTIONS -eq 'true') { $env:JARVIS_SOFTWARE_GL='1' }
$p=Start-Process -FilePath $exe -ArgumentList $argsList -WorkingDirectory $env:TEMP -PassThru
if (!$p.WaitForExit(65000)) { $p.Kill(); throw 'Timeout do smoke desktop.' }
if ($p.ExitCode -ne 0 -or !(Test-Path -LiteralPath $env:JARVIS_DESKTOP_REPORT)) { if (Test-Path -LiteralPath ($env:JARVIS_DESKTOP_REPORT+'.error.txt')) { Get-Content -LiteralPath ($env:JARVIS_DESKTOP_REPORT+'.error.txt') }; throw "Falha do smoke desktop ($($p.ExitCode))." }
Get-Content -LiteralPath $env:JARVIS_DESKTOP_REPORT
$report=Get-Content -LiteralPath $env:JARVIS_DESKTOP_REPORT -Raw | ConvertFrom-Json
if (!$report.storageAfterReload -or !$report.checks.offlineBlocked) { throw 'Verificações desktop ausentes.' }
Add-Type -AssemblyName System.IO.Compression.FileSystem
[IO.Compression.ZipFile]::CreateFromDirectory($runtime,(Join-Path $delivery "$Id-win-x64-portable.zip"),[IO.Compression.CompressionLevel]::Optimal,$true)
Get-ChildItem -LiteralPath $delivery -File | Sort-Object Name | ForEach-Object { (Get-FileHash -LiteralPath $_.FullName -Algorithm SHA256).Hash.ToLowerInvariant()+'  '+$_.Name } | Set-Content -LiteralPath (Join-Path $delivery 'SHA256SUMS.txt') -Encoding utf8
Write-Host 'WEB_DESKTOP_BUILD_OK'
