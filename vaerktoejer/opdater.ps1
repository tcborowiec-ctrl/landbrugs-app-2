# Henter nye tal til siden og retter dem i data/*.js og index.html.
# Start den ved at dobbeltklikke på "Opdater tal.cmd" i hovedmappen.
#
# Hver fil gemmes kun, hvis alle dens tal er hentet og kontrolleret.
# Fejler en kilde, bliver de gamle tal stående, og de andre filer opdateres stadig.
# Koder og kilder er beskrevet i DATAKILDER.md.
#
# Filen skal gemmes som UTF-8 med BOM, ellers læser Windows PowerShell æ, ø og å forkert.
param(
  [string]$Rod = (Split-Path -Parent $PSScriptRoot),
  [string]$DstApi = 'https://api.statbank.dk/v1',
  [string]$EuApi = 'https://api.tech.ec.europa.eu/agrifood/api',
  [string]$EcbApi = 'https://data-api.ecb.europa.eu/service/data',
  [string]$MarsApi = 'https://mars.sgav.dk/api/status',
  [string]$SgavFeed = 'https://www.sgav.dk/handlers/DynamicRss.ashx',
  [string]$RitzauFeed = 'https://via.ritzau.dk/rss/releases/latest?publisherId=',
  [switch]$UdenDst, # bruges på GitHub, hvor Danmarks Statistik ikke svarer
  [switch]$KunDst # bruges af automatisk-hentning.ps1 på ejerens pc. GitHub henter resten
)
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
try { [Console]::OutputEncoding = [Text.Encoding]::UTF8 } catch {}
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
Add-Type -AssemblyName System.Web.Extensions

$inv = [Globalization.CultureInfo]::InvariantCulture
$dansk = [Globalization.CultureInfo]::GetCultureInfo('da-DK')
$utf8 = New-Object Text.UTF8Encoding $false
# Dansk tid, også når scriptet kører på GitHub
$dkTid = [TimeZoneInfo]::FindSystemTimeZoneById('Romance Standard Time')
$nu = [TimeZoneInfo]::ConvertTimeFromUtc([DateTime]::UtcNow, $dkTid)
$idag = $nu.ToString('yyyy-MM-dd', $inv)
$script:fejl = @()
$script:tjek = @()

# ---------- Hjælpere ----------

function Get-Svar($url, $body) {
  $p = @{ Uri = $url; UseBasicParsing = $true; TimeoutSec = 90 }
  if ($body) { $p.Method = 'Post'; $p.ContentType = 'application/json'; $p.Body = $body }
  $svar = Invoke-WebRequest @p
  [Text.Encoding]::UTF8.GetString($svar.RawContentStream.ToArray()).TrimStart([char]0xFEFF)
}

function ConvertFrom-StorJson($tekst) {
  $s = New-Object Web.Script.Serialization.JavaScriptSerializer
  $s.MaxJsonLength = [int]::MaxValue
  , $s.DeserializeObject($tekst)
}

function Get-Fil($navn) { [IO.File]::ReadAllText((Join-Path $Rod $navn)).Replace("`r`n", "`n") }
function Save-Fil($navn, $tekst) { [IO.File]::WriteAllText((Join-Path $Rod $navn), $tekst, $utf8) }

# Bytter præcis ét sted i teksten, ellers stopper den
function Set-EtSted($tekst, $moenster, $ny, $hvad) {
  $fund = [regex]::Matches($tekst, $moenster)
  if ($fund.Count -ne 1) { throw "Fandt $($fund.Count) steder med $hvad. Der skal være 1." }
  $tekst.Remove($fund[0].Index, $fund[0].Length).Insert($fund[0].Index, $ny)
}

# Henter én tabel fra Danmarks Statistik: kode -> (periode -> tal eller null)
function Get-DstTal($tabel, $enhedVar, $enhedKode, $enhedTekst, $koder) {
  $info = Get-Svar "$DstApi/tableinfo/${tabel}?lang=da&format=JSON" | ConvertFrom-Json
  $enhed = ($info.variables | Where-Object { $_.id -eq $enhedVar }).values | Where-Object { $_.id -eq $enhedKode }
  if (-not $enhed -or $enhed.text -ne $enhedTekst) { throw "Enheden i $tabel er ændret til '$($enhed.text)'. Vi forventede '$enhedTekst'." }
  $body = @{
    table = $tabel; format = 'CSV'; lang = 'da'; valuePresentation = 'Code'
    variables = @(
      @{ code = 'PRODUKT'; values = @($koder) }
      @{ code = $enhedVar; values = @($enhedKode) }
      @{ code = 'Tid'; values = @('*') }
    )
  } | ConvertTo-Json -Depth 5
  $tal = @{}
  foreach ($r in (Get-Svar "$DstApi/data" $body | ConvertFrom-Csv -Delimiter ';')) {
    if (-not $tal[$r.PRODUKT]) { $tal[$r.PRODUKT] = @{} }
    $periode = $r.TID -replace '^(\d{4})M(\d\d)$', '$1-$2'
    # ".." og 0 betyder begge, at der ikke findes et tal
    if ($r.INDHOLD -eq '..' -or $r.INDHOLD -match '^0+([.,]0+)?$') { $tal[$r.PRODUKT][$periode] = $null }
    elseif ($r.INDHOLD -match '^\d+([.,]\d+)?$') { $tal[$r.PRODUKT][$periode] = [double]::Parse($r.INDHOLD.Replace(',', '.'), $inv) }
    else { throw "Ukendt værdi '$($r.INDHOLD)' i $tabel, $periode." }
  }
  @{ dato = ([string]$info.updated).Substring(0, 10); tal = $tal }
}

# Retter punkterne for hver vare i én datafil. $nye: id -> (periode -> tal)
function Update-Datafil($fil, $nye, $offentliggjort, $note) {
  $tekst = Get-Fil $fil
  $antalNye = 0; $antalRettet = 0; $sidste = ''
  $ider = @([regex]::Matches($tekst, "\bid: '([^']+)'") | ForEach-Object { $_.Groups[1].Value })
  if (@(Compare-Object $ider @($nye.Keys)).Count) { throw "Varerne i $fil passer ikke med listen i opdater.ps1." }

  foreach ($id in $ider) {
    $start = $tekst.IndexOf("id: '$id'")
    $fund = ([regex]"punkter: \[(?:\['[^']+', [^\]]+\]|[\s,])*\]").Match($tekst, $start)
    if (-not $fund.Success) { throw "Fandt ikke tallene for $id i $fil." }

    $gamle = @{}
    foreach ($m in [regex]::Matches($fund.Value, "\['([^']+)', ([^\]]+)\]")) {
      $v = $m.Groups[2].Value
      $gamle[$m.Groups[1].Value] = if ($v -eq 'null') { $null } else { [double]::Parse($v, $inv) }
    }
    if (-not $gamle.Count) { throw "$id i $fil har ingen tal i forvejen." }
    $foerste = @($gamle.Keys | Sort-Object)[0]
    $hentet = $nye[$id]
    $perioder = @($hentet.Keys | Where-Object { $_ -ge $foerste } | Sort-Object)

    foreach ($p in $gamle.Keys) {
      if (-not $hentet.ContainsKey($p)) { throw "$id mangler $p i de nye tal." }
      if ($null -ne $gamle[$p] -and $null -eq $hentet[$p]) { throw "$id har mistet tallet for $p." }
    }
    $forrige = $null
    foreach ($p in $perioder) {
      $v = $hentet[$p]
      if (-not $gamle.ContainsKey($p)) {
        $antalNye++
        if ($null -ne $v -and $null -ne $forrige -and ($v -gt 1.5 * $forrige -or $v -lt $forrige / 1.5)) {
          $script:tjek += "$fil, ${id}: tallet for $p er $v, men tallet før var $forrige. Passer det?"
        }
      }
      elseif ($v -ne $gamle[$p]) { $antalRettet++ }
      if ($null -ne $v) { $forrige = $v }
    }
    if (-not $sidste -or $perioder[-1] -gt $sidste) { $sidste = $perioder[-1] }

    $punkt = { param($p) "['$p', " + $(if ($null -eq $hentet[$p]) { 'null' } else { $hentet[$p].ToString($inv) }) + ']' }
    if ($fund.Value.Contains("`n")) {
      $linjer = $perioder | Group-Object { $_.Substring(0, 4) } | ForEach-Object {
        '        ' + (@($_.Group | ForEach-Object { & $punkt $_ }) -join ', ')
      }
      $ny = "punkter: [`n" + (@($linjer) -join ",`n") + "`n      ]"
    }
    else { $ny = 'punkter: [' + (@($perioder | ForEach-Object { & $punkt $_ }) -join ', ') + ']' }
    $tekst = $tekst.Remove($fund.Index, $fund.Length).Insert($fund.Index, $ny)
  }

  $tekst = Set-EtSted $tekst "(?m)^  hentet: '[^']*'" "  hentet: '$idag'" 'hentet'
  if ($offentliggjort) { $tekst = Set-EtSted $tekst "(?m)^  offentliggjort: '[^']*'" "  offentliggjort: '$offentliggjort'" 'offentliggjort' }
  if ($note) { $tekst = Set-EtSted $tekst "(?m)^  note: '[^']*'" "  note: '$note'" 'note' }
  Save-Fil $fil $tekst
  "nye tal: $antalNye, rettede tal: $antalRettet, seneste periode: $sidste"
}

function Invoke-Trin($navn, $kode, [switch]$Dst) {
  Write-Host "$navn ... " -NoNewline
  if (($Dst -and $UdenDst) -or (-not $Dst -and $KunDst)) { Write-Host 'sprunget over'; return }
  try { Write-Host (& $kode) -ForegroundColor Green }
  catch {
    Write-Host 'FEJL. De gamle tal er beholdt.' -ForegroundColor Red
    $script:fejl += "${navn}: $($_.Exception.Message)"
  }
}

# Kobler vores id'er til Danmarks Statistiks koder
function Select-Varer($tal, $koder) {
  $ud = @{}
  foreach ($id in $koder.Keys) {
    if (-not $tal[$koder[$id]]) { throw "Kilden har ingen tal for $id (kode $($koder[$id]))." }
    $ud[$id] = $tal[$koder[$id]]
  }
  $ud
}

# ---------- De enkelte emner ----------

Write-Host ''
Write-Host 'Henter nye tal. Det tager normalt under et minut.'
Write-Host ''

Invoke-Trin -Dst 'Korn' {
  $k = @{ hvede = '1000'; rug = '1005'; byg = '1010'; maltbyg = '1011'; havre = '1015'; triticale = '1020'; raps = '1025' }
  $d = Get-DstTal 'LPRIS10' 'ENHED' '320' 'Løbende priser' $k.Values
  Update-Datafil 'data/korn.js' (Select-Varer $d.tal $k) $d.dato
}

Invoke-Trin -Dst 'Korn ab gård' {
  $k = @{ hvede = '1036'; rug = '1042'; foderbyg = '1046'; maltbyg = '1052'; raps = '1122' }
  $d = Get-DstTal 'LPRIS11' 'ENHED' '320' 'Løbende priser' $k.Values
  Update-Datafil 'data/korn-gaard.js' (Select-Varer $d.tal $k) $d.dato
}

Invoke-Trin 'Korn, ugepriser fra EU' {
  $navne = @{ 'Feed wheat' = 'hvede'; 'Feed rye' = 'rug'; 'Feed barley' = 'foderbyg'; 'Malting barley' = 'maltbyg' }
  # Kr. pr. euro, gennemsnit pr. måned. Mangler måneden endnu, bruges den seneste.
  $kurs = @{}
  foreach ($r in (Get-Svar "$EcbApi/EXR/M.DKK.EUR.SP00.A?format=csvdata&startPeriod=2021-12&detail=dataonly" | ConvertFrom-Csv)) {
    $v = [double]::Parse($r.OBS_VALUE, $inv)
    if ($v -lt 7.3 -or $v -gt 7.6) { throw "Eurokursen for $($r.TIME_PERIOD) er $v. Det ser forkert ud." }
    $kurs[$r.TIME_PERIOD] = $v
  }
  $sidsteKurs = @($kurs.Keys | Sort-Object)[-1]
  if (-not $sidsteKurs) { throw 'Eurokursen mangler.' }

  $ud = @{}; $set = @{}
  foreach ($id in $navne.Values) { $ud[$id] = @{} }
  foreach ($r in (ConvertFrom-StorJson (Get-Svar "$EuApi/cereal/prices?memberStateCodes=DK&years=$($nu.Year)"))) {
    $id = $navne[[string]$r.productName]
    if (-not $id -or $r.stageName -ne 'Rendu Port - Delivered' -or $r.marketName -ne 'Kobenhavn') { continue }
    if ($r.unit -ne 'TONNES' -or $r.price -notmatch "^$([char]0x20AC)(\d*),(\d\d)$") { throw "Ukendt pris: $($r.price) $($r.unit)" }
    $euro = [double]::Parse("0$($Matches[1]).$($Matches[2])", $inv)
    if ($euro -eq 0) { continue } # betyder, at tallet mangler
    $uge = [datetime]::ParseExact($r.beginDate, 'dd/MM/yyyy', $inv).ToString('yyyy-MM-dd', $inv)
    $udgivet = [datetime]::ParseExact($r.referencePeriod, 'dd/MM/yyyy', $inv)
    if ($set["$id$uge"] -and $set["$id$uge"] -ge $udgivet) { continue } # samme uge to gange: brug den nyeste
    $set["$id$uge"] = $udgivet
    $md = $uge.Substring(0, 7)
    $k = if ($kurs[$md]) { $kurs[$md] } elseif ($md -gt $sidsteKurs) { $kurs[$sidsteKurs] } else { throw "Eurokursen for $md mangler." }
    $ud[$id][$uge] = [math]::Round($euro * $k / 10, 1)
  }
  # EU viser kun omkring fem år. Behold de uger, der er faldet ud.
  $tekst = Get-Fil 'data/korn-uge.js'
  foreach ($id in @($ud.Keys)) {
    if (-not $ud[$id].Count) { throw "EU har ingen priser på $id." }
    $del = [regex]::Match($tekst, "id: '$id'[\s\S]*?punkter: \[([\s\S]*?\])\s*\]").Groups[1].Value
    foreach ($m in [regex]::Matches($del, "\['([^']+)', ([^\]]+)\]")) {
      $p = $m.Groups[1].Value
      if (-not $ud[$id].ContainsKey($p) -and $m.Groups[2].Value -ne 'null') { $ud[$id][$p] = [double]::Parse($m.Groups[2].Value, $inv) }
      elseif (-not $ud[$id].ContainsKey($p)) { $ud[$id][$p] = $null }
    }
  }
  Update-Datafil 'data/korn-uge.js' $ud
}

Invoke-Trin -Dst 'Såsæd' {
  $k = @{ vinterhvede = '1380'; vaarhvede = '1385'; vinterrug = '1390'; hybridrug = '1392'; vinterbyg = '1395'; vaarbyg = '1400'; havre = '1405'; majs = '1410'; aerter = '1420'; raps = '1425' }
  $d = Get-DstTal 'LPRIS38' 'ENHED' '320' 'Løbende priser' $k.Values
  Update-Datafil 'data/saasaed.js' (Select-Varer $d.tal $k) $d.dato
}

Invoke-Trin 'Gødning i EU' {
  $mdr = 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
  $navne = @{ 'N (Nitrogen)' = 'n'; 'P (Phosphorus)' = 'p'; 'K (Potash)' = 'k' }
  $ud = @{ n = @{}; p = @{}; k = @{} }
  foreach ($r in (ConvertFrom-StorJson (Get-Svar "$EuApi/fertiliser/prices"))) {
    $id = $navne[[string]$r.product]; $m = [array]::IndexOf($mdr, [string]$r.month) + 1
    if (-not $id -or $m -lt 1 -or $r.unit -ne ([string][char]0x20AC + '/tonne') -or [double]$r.price -le 0) { throw "Ukendt række: $($r.product), $($r.month), $($r.unit), $($r.price)" }
    $ud[$id][('{0}-{1:00}' -f $r.year, $m)] = [double]$r.price
  }
  Update-Datafil 'data/goedning-eu.js' $ud
}

Invoke-Trin -Dst 'Gødning i Danmark' {
  $k = @{ ialt = '0375'; kvaelstof = '0385'; fosfor = '0390'; kalium = '0395'; np = '0405'; pk = '0410'; npk = '0415' }
  $d = Get-DstTal 'LPRIS22' 'TAL' '178' 'Indeks (2020=100)' $k.Values
  Update-Datafil 'data/goedning-dk.js' (Select-Varer $d.tal $k) $d.dato
}

Invoke-Trin -Dst 'Maskiner' {
  $k = @{ traktorer = '0615'; markmaskiner = '0580'; jordbehandling = '0585'; hoest = '0590' }
  $d = Get-DstTal 'LPRIS22' 'TAL' '178' 'Indeks (2020=100)' $k.Values
  $varer = Select-Varer $d.tal $k
  $svar = Update-Datafil 'data/maskiner.js' $varer $d.dato
  if ($varer.traktorer['2025K2'] -ne 132) { $script:tjek += 'data/maskiner.js: traktortallet for 2. kvartal 2025 er ikke længere 132. Ret eller fjern noten.' }
  $svar
}

Invoke-Trin 'Grøn trepart' {
  $aar = $nu.Year; $kv = [int][math]::Ceiling($nu.Month / 3)
  $hist = ConvertFrom-StorJson (Get-Svar "$MarsApi/projects/history?fromYear=2025&fromQuarter=1&toYear=$aar&toQuarter=$kv")
  $maal = (ConvertFrom-StorJson (Get-Svar "$MarsApi/metadata")).nationalGoals
  $kommuner = ConvertFrom-StorJson (Get-Svar "$MarsApi/municipality")
  if ($kommuner.Count -lt 98) { throw "MARS sendte kun $($kommuner.Count) kommuner." }
  if ($maal.afforestationEffortHa -ne 250000 -or $maal.extractionEffortHa -ne 140000 -or $maal.nitrogenReductionT -ne 12776) {
    throw 'De nationale mål er ændret. Teksten om målene skal rettes først.'
  }

  # 6 = forundersøgelse, 10 = etablering, 15 = anlagt
  $sum = @{}
  foreach ($s in 6, 10, 15) { $sum[$s] = @{ n = 0.0; lavbund = 0.0; skov = 0.0; ider = @{} } }
  foreach ($k in $kommuner) {
    foreach ($p in $k.projects) {
      $x = $sum[[int]$p.projectStatus]
      if (-not $x) { continue }
      $x.n += [double]$p.nitrogenReductionT; $x.lavbund += [double]$p.extractionEffortHa; $x.skov += [double]$p.afforestationEffortHa
      $x.ider[[string]$p.projectId] = 1
    }
  }
  $punkter = @{ anlagt = @{}; etablering = @{}; forundersoegelse = @{} }
  foreach ($r in $hist) {
    $p = "$($r.year)K$($r.quarter)"
    $punkter.anlagt[$p] = [double]$r.totalEstablishedProjects
    $punkter.etablering[$p] = [double]$r.totalAssessedProjects
    $punkter.forundersoegelse[$p] = [double]$r.totalApprovedProjects
  }
  $nyeste = "${aar}K$kv"
  foreach ($par in @(@(15, 'anlagt'), @(10, 'etablering'), @(6, 'forundersoegelse'))) {
    $a = $sum[$par[0]].ider.Count; $b = $punkter[$par[1]][$nyeste]
    if (-not $b -or [math]::Abs($a - $b) -gt [math]::Max(3, 0.02 * $b)) { throw "Antal projekter passer ikke sammen ($($par[1]): $a mod $b)." }
  }

  $hel = { param($v) ([math]::Round($v)).ToString('#,0', $dansk) }
  $bredde = { param($v, $m) [math]::Min(100.0, 100.0 * $v / $m).ToString('0.##', $inv) }
  $blok = { param($titel, $maalTekst, $felt, $m, $anlagtTekst, $restTekst)
    $anlagt = [math]::Round($sum[15][$felt]); $under = $sum[6][$felt]; $rest = [math]::Round($under + $sum[10][$felt])
    $pct = 100 * ($anlagt + $rest) / $m
    $pctTekst = $pct.ToString($(if ($pct -lt 10) { '0.0' } else { '0' }), $dansk)
    $kun = if ($under -gt $rest / 2) { $restTekst[1] } else { '' }
    @(
      '        <div class="maal">'
      "          <h4>$titel</h4>"
      "          <p>$maalTekst</p>"
      "          <div class=`"maal-bjaelke`" aria-hidden=`"true`"><span class=`"anlagt`" style=`"width:$(& $bredde $anlagt $m)%`"></span><span class=`"godkendt`" style=`"width:$(& $bredde $rest $m)%`"></span></div>"
      "          <p><strong>$(& $hel $anlagt) $anlagtTekst</strong> Yderligere $(& $hel $rest) $($restTekst[0])$kun. Tilsammen er det $pctTekst % af målet.</p>"
      '        </div>'
    ) -join "`n"
  }
  $ha = 'hektar er godkendt', ', de fleste kun til forundersøgelse'
  $html = @(
    & $blok 'Ny skov' 'Mål: 250.000 hektar frem mod 2045' 'skov' 250000 'hektar er anlagt.' $ha
    & $blok 'Lavbundsjord taget ud af drift' 'Mål: 140.000 hektar frem mod 2030' 'lavbund' 140000 'hektar er anlagt.' $ha
    & $blok 'Mindre kvælstof til vandmiljøet' 'Mål: 12.776 ton mindre. En del af det skal nås med nye regler for markerne.' 'n' 12776 'ton er nået med anlagte projekter.' @('ton ventes fra godkendte projekter', ', de fleste kun godkendt til forundersøgelse')
  ) -join "`n"

  $side = Get-Fil 'index.html'
  $side = Set-EtSted $side '(?s)(?<=<!-- MÅL START[^\n]*\n).*?(?=\n        <!-- MÅL SLUT -->)' $html 'målene for grøn trepart'
  $side = Set-EtSted $side '(?<=<span id="mars-dato">)[^<]*(?=</span>)' $nu.ToString("d. MMMM yyyy", $dansk) 'datoen for MARS'

  # Kvartalet er altid i gang, når vi henter
  $note = "$kv. kvartal $aar var ikke slut, da vi hentede tallene, så tallet kan ændre sig. Ændringen på et år har vi selv regnet ud."
  $svar = Update-Datafil 'data/trepart.js' $punkter $null $note
  Save-Fil 'index.html' $side
  $svar
}

# Overskrift, dato og link fra myndighedernes egne feeds. Selve artiklerne kopieres ikke.
Invoke-Trin 'Nyheder' {
  $kilder = @(
    @{ navn = 'Styrelsen for Grøn Arealomlægning og Vandmiljø'; feed = $SgavFeed; link = '^https://www\.sgav\.dk/alle-nyheder/nyheder/\d{4}/[^/]+/[^/]+$' }
    @{ navn = 'Ministeriet for Natur og Dyrevelfærd'; feed = "${RitzauFeed}13562216"; link = '^https://via\.ritzau\.dk/pressemeddelelse/\d+/' }
    @{ navn = 'Miljøministeriet'; feed = "${RitzauFeed}13560422"; link = '^https://via\.ritzau\.dk/pressemeddelelse/\d+/' }
  )
  # Kun nyheder om markbrug kommer med. Ret ordene her, hvis noget mangler eller fylder for meget.
  $med = 'landbrug|landmænd|landmand|\bmarker(ne)?\b|markregulering|markkort|markplan|gødning|gødsk|kvælstof|fosfor|udledningsgræns|afgrøde|\bkorn|\braps|såsæd|skadegører|plantebeskyt|sprøjte|pesticid|konditionalitet|grundbetaling|bio-ordning|trepart|lavbund|minivådområde'
  $ikke = '\bulv|\bjagt|vildt|fisker|skoleordning|\bmink|folkekirk|kommuner søge'
  $maxDage = 90; $maxAntal = 12

  $fil = 'data/nyheder.js'
  $gamle = @([regex]::Matches((Get-Fil $fil), '(?m)^    (\{.*\}),?$') | ForEach-Object { $_.Groups[1].Value | ConvertFrom-Json })
  $alle = @(); $ok = 0; $sprunget = @()
  foreach ($k in $kilder) {
    try {
      $xml = New-Object Xml.XmlDocument
      $xml.XmlResolver = $null
      $xml.LoadXml((Get-Svar $k.feed))
      $poster = @($xml.SelectNodes('/rss/channel/item') | Where-Object { $_.SelectSingleNode('link').InnerText -match $k.link })
      if (-not $poster.Count) { throw 'Feedet har ingen nyheder. Måske er adressen eller formatet ændret.' }
      $fundet = @(foreach ($p in $poster) {
        $titel = ($p.SelectSingleNode('title').InnerText -replace '\s+', ' ').Trim()
        $tekst = "$titel $($p.SelectSingleNode('description').InnerText)"
        if (-not $titel -or $tekst -notmatch $med -or $tekst -match $ikke) { continue }
        $tid = [TimeZoneInfo]::ConvertTime([DateTimeOffset]::Parse($p.SelectSingleNode('pubDate').InnerText, $inv), $dkTid)
        [pscustomobject]@{ dato = $tid.ToString('yyyy-MM-dd HH:mm', $inv); titel = $titel; url = $p.SelectSingleNode('link').InnerText; kilde = $k.navn }
      })
      $alle += $fundet; $ok++
    }
    catch {
      # Én kilde nede må ikke stoppe de andre. Dens gamle nyheder bliver stående.
      $alle += @($gamle | Where-Object { $_.kilde -eq $k.navn })
      $sprunget += "Nyheder fra $($k.navn): $($_.Exception.Message)"
    }
  }
  if (-not $ok) { throw ($sprunget -join ' ') }
  $script:fejl += $sprunget

  $fra = $nu.AddDays(-$maxDage).ToString('yyyy-MM-dd', $inv); $til = $nu.ToString('yyyy-MM-dd HH:mm', $inv)
  $valgt = @($alle | Where-Object { $_.dato -ge $fra -and $_.dato -le $til } | Sort-Object dato -Descending |
    Group-Object titel | ForEach-Object { $_.Group[0] } | Sort-Object dato -Descending | Select-Object -First $maxAntal)
  $kendte = @($gamle | ForEach-Object { $_.url })
  $antalNye = @($valgt | Where-Object { $kendte -notcontains $_.url }).Count
  $linjer = @($valgt | ForEach-Object { '    ' + ($_ | Select-Object dato, titel, url, kilde | ConvertTo-Json -Compress) }) -join ",`n"
  Save-Fil $fil (@(
    '// Nyheder til forsiden. Filen skrives af vaerktoejer/opdater.ps1, så ret den ikke i hånden.'
    'window.LANDBRUGSDATA = window.LANDBRUGSDATA || {};'
    'window.LANDBRUGSDATA.nyheder = {'
    "  hentet: '$idag',"
    '  punkter: ['
    $linjer
    '  ]'
    '};'
    ''
  ) -join "`n")
  "nye: $antalNye, vist i alt: $($valgt.Count), kilder: $ok af $($kilder.Count)"
}

# ---------- Resultat ----------

Write-Host ''
if ($script:tjek.Count) {
  Write-Host 'Kig lige på det her:' -ForegroundColor Yellow
  $script:tjek | ForEach-Object { Write-Host "- $_" }
  Write-Host ''
}
if ($script:fejl.Count) {
  Write-Host 'Noget gik galt:' -ForegroundColor Red
  $script:fejl | ForEach-Object { Write-Host "- $_" }
  Write-Host 'Prøv igen senere. Hjælper det ikke, så vis teksten her til en af dine AI-modeller.'
  exit 1
}
Write-Host 'Færdig. Åbn siden, eller tryk F5, for at se de nye tal.' -ForegroundColor Green
exit 0
