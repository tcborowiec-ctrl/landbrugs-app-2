# Henter tal fra Danmarks Statistik og lægger dem på hjemmesiden, uden at nogen skal gøre noget.
# Slås til og fra med "Automatisk hentning.cmd" i hovedmappen. Windows starter den så én gang om dagen.
#
# Tallene hentes i en midlertidig kopi af projektet fra GitHub. Projektmappen bliver aldrig ændret,
# så hentningen forstyrrer ikke en AI-model, der arbejder i den.
# Resultatet skrives i automatisk-hentning.log ved siden af denne fil. Loggen kommer ikke på GitHub.
#
# Filen skal gemmes som UTF-8 med BOM, ellers læser Windows PowerShell æ, ø og å forkert.
param(
  [switch]$Opsaet,  # slå til eller fra
  [string]$Projekt, # adressen på projektet. Bruges til test, ellers findes den selv
  [string]$Log = (Join-Path $PSScriptRoot 'automatisk-hentning.log')
)
$ErrorActionPreference = 'Stop'
try { [Console]::OutputEncoding = [Text.Encoding]::UTF8 } catch {}
$opgave = 'Overdrevsgården - hent tal'
$maksDage = 7 # vis først en besked, når det har fejlet så længe

# ---------- Slå til og fra ----------

if ($Opsaet) {
  $findes = Get-ScheduledTask -TaskName $opgave -ErrorAction SilentlyContinue
  if ($findes) {
    Write-Host 'Automatisk hentning er slået TIL.' -ForegroundColor Green
    if ((Read-Host 'Skriv FRA for at slå den fra, eller tryk Enter for at beholde den') -eq 'FRA') {
      Unregister-ScheduledTask -TaskName $opgave -Confirm:$false
      Write-Host 'Automatisk hentning er nu slået FRA.'
      exit 0
    }
  }
  else {
    Write-Host 'Automatisk hentning er slået FRA.'
    Write-Host 'Slår du den til, henter din pc tal fra Danmarks Statistik hver dag kl. 12 og lægger nye tal på hjemmesiden.'
    if ((Read-Host 'Skriv TIL for at slå den til, eller tryk Enter for at lade være') -ne 'TIL') { exit 0 }
  }
  # Oprettes også igen, når den er slået til, så stien passer, hvis mappen er flyttet
  $start = New-ScheduledTaskAction -Execute 'powershell.exe' -Argument "-NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File `"$PSCommandPath`""
  $tid = New-ScheduledTaskTrigger -Daily -At '12:00'
  $valg = New-ScheduledTaskSettingsSet -StartWhenAvailable -RunOnlyIfNetworkAvailable -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -ExecutionTimeLimit (New-TimeSpan -Minutes 20) -MultipleInstances IgnoreNew
  Register-ScheduledTask -TaskName $opgave -Action $start -Trigger $tid -Settings $valg -Force -Description 'Henter tal fra Danmarks Statistik til hjemmesiden Overdrevsgården.' | Out-Null
  Write-Host 'Automatisk hentning er slået TIL. Var pc''en slukket kl. 12, hentes tallene, når den er tændt igen.' -ForegroundColor Green
  Write-Host 'Prøver den nu. Det tager normalt under et minut.'
}

# ---------- Hent og læg på GitHub ----------

function Write-Log($tekst) {
  Write-Host $tekst
  Add-Content -LiteralPath $Log -Value "$(Get-Date -Format 'yyyy-MM-dd HH:mm') $tekst" -Encoding UTF8
}

# Kører et program og stopper ved fejl. Et program må gerne skrive til fejlkanalen uden at fejle.
function Invoke-Program($program, $argumenter) {
  $ErrorActionPreference = 'Continue'
  $svar = (& $program @argumenter 2>&1 | ForEach-Object { "$_" }) -join "`n"
  if ($LASTEXITCODE) { throw "$program $($argumenter -join ' ') fejlede: $svar" }
  $svar
}

$env:GIT_TERMINAL_PROMPT = '0'; $env:GCM_INTERACTIVE = 'never' # ingen vinduer, der venter på svar
$kopi = Join-Path ([IO.Path]::GetTempPath()) "overdrevsgaarden-$([guid]::NewGuid().ToString('N'))"
$ok = $false
try {
  if (-not $Projekt) { $Projekt = Invoke-Program 'git' @('-C', $PSScriptRoot, 'remote', 'get-url', 'origin') }
  Invoke-Program 'git' @('clone', '-q', '-c', 'core.autocrlf=false', '--branch', 'main', $Projekt, $kopi) | Out-Null

  $ErrorActionPreference = 'Continue'
  $udskrift = (& powershell.exe -NoProfile -ExecutionPolicy Bypass -File (Join-Path $kopi 'vaerktoejer\opdater.ps1') -KunDst 2>&1 | ForEach-Object { "$_" }) -join "`n"
  $kode = $LASTEXITCODE
  $ErrorActionPreference = 'Stop'

  # Usædvanlige tal må ikke komme på hjemmesiden, uden at et menneske har set dem
  if ($udskrift.Contains('Kig lige på det her:')) { throw "Tallene ser usædvanlige ud og er ikke lagt på siden. Kør `"Opdater tal.cmd`", og vis teksten til en AI-model.`n$udskrift" }

  # Er kun datoen for hentning ændret, er der ikke noget nyt at gemme
  if (Invoke-Program 'git' @('-C', $kopi, 'diff', '-I', '^  hentet: ', '--', 'data')) {
    Invoke-Program 'git' @('-C', $kopi, 'add', 'data') | Out-Null
    Invoke-Program 'git' @('-C', $kopi, 'commit', '-q', '-m', 'I1: Automatisk hentning fra Danmarks Statistik') | Out-Null
    try { Invoke-Program 'git' @('-C', $kopi, 'push', '-q', 'origin', 'HEAD:main') | Out-Null }
    catch {
      # En anden har pushet imens
      Invoke-Program 'git' @('-C', $kopi, 'pull', '-q', '--rebase', 'origin', 'main') | Out-Null
      Invoke-Program 'git' @('-C', $kopi, 'push', '-q', 'origin', 'HEAD:main') | Out-Null
    }
    $resultat = 'Nye tal er lagt på hjemmesiden.'
  }
  else { $resultat = 'Ingen nye tal.' }

  if ($kode) { throw "$resultat Men mindst én kilde fejlede:`n$udskrift" }
  Write-Log "OK: $resultat"
  $ok = $true
}
catch { Write-Log "FEJL: $($_.Exception.Message)" }
finally { if (Test-Path -LiteralPath $kopi) { Remove-Item -LiteralPath $kopi -Recurse -Force -ErrorAction SilentlyContinue } }

if ($ok) { exit 0 }
if (-not $Opsaet) {
  $sidst = @(Get-Content -LiteralPath $Log -Encoding UTF8 | Where-Object { $_ -match '^\d{4}-\d\d-\d\d \d\d:\d\d OK: ' })[-1]
  if (-not $sidst -or [datetime]::ParseExact($sidst.Substring(0, 10), 'yyyy-MM-dd', [Globalization.CultureInfo]::InvariantCulture) -lt (Get-Date).AddDays(-$maksDage)) {
    # Lukker selv efter 10 minutter
    (New-Object -ComObject WScript.Shell).Popup("Tal fra Danmarks Statistik kan ikke hentes automatisk. Vis denne fil til en af dine AI-modeller:`n`n$Log", 600, 'Overdrevsgården', 48) | Out-Null
  }
}
exit 1
