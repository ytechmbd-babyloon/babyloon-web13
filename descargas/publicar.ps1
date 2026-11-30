# Publica las apps en https://descargas.babyloon.app (30-nov-2026)
#
# El numero de version lo lee del propio APK (versionCode = el numero tras
# el + del pubspec.yaml), asi nunca se publica con un numero que no es el
# suyo: si la web dijera 3 y la app llevara 2, la app avisaria de una
# version nueva cada vez que se abre.
#
# Uso, desde esta carpeta (una app o las dos):
#   powershell -ExecutionPolicy Bypass -File publicar.ps1 -Clientes C:\ruta\app-release.apk -Pro C:\ruta\app-release.apk
#
# Si cambian los identificadores de las apps (tarea 9), cambialos aqui abajo.
param([string]$Clientes = "", [string]$Pro = "")
$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

if (-not $Clientes -and -not $Pro) { Write-Host "Indica -Clientes y/o -Pro con la ruta del APK." -ForegroundColor Red; exit 1 }
$aapt = Get-ChildItem "$env:LOCALAPPDATA\Android\Sdk\build-tools" -Recurse -Filter aapt.exe -ErrorAction SilentlyContinue |
        Sort-Object FullName | Select-Object -Last 1 -ExpandProperty FullName
if (-not $aapt) { Write-Host "No encuentro aapt.exe (Android SDK > build-tools)." -ForegroundColor Red; exit 1 }

function Publicar([string]$ruta, [string]$nombre, [string]$paquete) {
  if (-not $ruta) { return }
  if (-not (Test-Path $ruta)) { throw "No encuentro ${ruta}" }
  $linea = (& $aapt dump badging $ruta | Select-String "^package:" | Select-Object -First 1).Line
  if ($linea -notmatch "name='([^']+)'.*versionCode='(\d+)'") { throw "No se pudo leer la version de ${ruta}" }
  $pkg = $Matches[1]; $build = [int]$Matches[2] % 1000
  if ($pkg -ne $paquete) { throw "${ruta} es ${pkg} y aqui va ${paquete} (es el APK de la otra app?)" }
  Write-Host "${nombre} - version ${build}" -ForegroundColor Green
  $copia = Join-Path $env:TEMP $nombre
  Copy-Item $ruta $copia -Force
  node partir.js --build $build $copia
  if ($LASTEXITCODE -ne 0) { throw "partir.js fallo con ${nombre}" }
}

Publicar $Clientes "babyloon.apk"     "com.example.babyloon_app"
Publicar $Pro      "babyloon-pro.apk" "com.example.babyloon_pro"
npx wrangler deploy
Write-Host "Comprueba: https://descargas.babyloon.app/version.json" -ForegroundColor Green
