param(
    [string]$RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
)

$ErrorActionPreference = "Stop"
$failed = $false

function Fail($msg) {
    Write-Host "[FAIL] $msg" -ForegroundColor Red
    $script:failed = $true
}

function Pass($msg) {
    Write-Host "[OK]   $msg" -ForegroundColor Green
}

Write-Host "=== 1. Bilingual Documentation Pair Check ==="
$docPairs = @(
    @("README.md", "README.zh-CN.md"),
    @("CONTRIBUTING.md", "CONTRIBUTING.zh-CN.md"),
    @("CHANGELOG.md", "CHANGELOG.zh-CN.md")
)
foreach ($pair in $docPairs) {
    $a = Join-Path $RepoRoot $pair[0]
    $b = Join-Path $RepoRoot $pair[1]
    if ((Test-Path $a) -and (Test-Path $b)) {
        Pass "$($pair[0]) <-> $($pair[1])"
    } else {
        Fail "Missing bilingual doc pair: $($pair[0]) / $($pair[1])"
    }
}

Write-Host "=== 2. Locale JSON Parity & Placeholder Check ==="
$enPath = Join-Path $RepoRoot "locales\en-US.json"
$zhPath = Join-Path $RepoRoot "locales\zh-CN.json"
if (-not (Test-Path $enPath) -or -not (Test-Path $zhPath)) {
    Fail "locales/en-US.json and locales/zh-CN.json are both required."
} else {
    try {
        $enObj = Get-Content $enPath -Raw -Encoding UTF8 | ConvertFrom-Json
        $zhObj = Get-Content $zhPath -Raw -Encoding UTF8 | ConvertFrom-Json

        $enProps = @{}
        foreach ($p in $enObj.PSObject.Properties) { $enProps[$p.Name] = [string]$p.Value }
        $zhProps = @{}
        foreach ($p in $zhObj.PSObject.Properties) { $zhProps[$p.Name] = [string]$p.Value }

        $missingInZh = @($enProps.Keys | Where-Object { -not $zhProps.ContainsKey($_) })
        $missingInEn = @($zhProps.Keys | Where-Object { -not $enProps.ContainsKey($_) })

        if ($missingInZh.Count -gt 0) { Fail "Keys missing in zh-CN.json: $($missingInZh -join ', ')" }
        if ($missingInEn.Count -gt 0) { Fail "Keys missing in en-US.json: $($missingInEn -join ', ')" }

        $emptyCount = 0
        $phMismatch = 0
        foreach ($k in $enProps.Keys) {
            if ([string]::IsNullOrEmpty($enProps[$k].Trim())) {
                Fail "Empty value in en-US.json for key '$k'"
                $emptyCount++
            }
            if ($zhProps.ContainsKey($k)) {
                if ([string]::IsNullOrEmpty($zhProps[$k].Trim())) {
                    Fail "Empty value in zh-CN.json for key '$k'"
                    $emptyCount++
                }
                $enPh = ([regex]::Matches($enProps[$k], '\{\d+\}') | ForEach-Object { $_.Value } | Sort-Object -Unique) -join ','
                $zhPh = ([regex]::Matches($zhProps[$k], '\{\d+\}') | ForEach-Object { $_.Value } | Sort-Object -Unique) -join ','
                if ($enPh -ne $zhPh) {
                    Fail "Placeholder mismatch for key '$k': en-US=[$enPh] vs zh-CN=[$zhPh]"
                    $phMismatch++
                }
            }
        }

        if ($missingInZh.Count -eq 0 -and $missingInEn.Count -eq 0 -and $emptyCount -eq 0 -and $phMismatch -eq 0) {
            Pass "en-US.json and zh-CN.json match 100% ($($enProps.Count) keys, all placeholders verified)."
        }
    } catch {
        Fail "Failed to parse locale JSON: $_"
    }
}

Write-Host "=== 3. Schema, Catalog & Rule Pack v2 Validation ==="
$schemaPath = Join-Path $RepoRoot "spec\rule-pack.schema.json"
$catsPath = Join-Path $RepoRoot "catalog\categories.json"
$gamesPath = Join-Path $RepoRoot "catalog\games.json"

foreach ($jf in @($schemaPath, $catsPath, $gamesPath)) {
    if (-not (Test-Path $jf)) {
        Fail "Missing required JSON file: $jf"
    } else {
        try {
            $null = Get-Content $jf -Raw -Encoding UTF8 | ConvertFrom-Json
            Pass "Valid JSON: $(($jf.Substring($RepoRoot.Length + 1)) -replace '\\', '/')"
        } catch {
            Fail "Invalid JSON in ${jf}: $_"
        }
    }
}

$requiredRuleFields = @(
    "schemaVersion", "gameId", "gameTitleEn", "gameTitleZh", "engine",
    "categoryCode", "packVersion", "verificationStatus", "verifiedBy",
    "coreEntityIds", "extendedEntityIds", "themedEntityIds",
    "assetNameTokens", "extendedAssetNameTokens", "textureNameTokens",
    "textKeys", "dialoguePortraitIds"
)

$guardedTokens = New-Object 'System.Collections.Generic.HashSet[string]' ([System.StringComparer]::OrdinalIgnoreCase)
$rulePacksDir = Join-Path $RepoRoot "rule-packs"
if (Test-Path $rulePacksDir) {
    $ruleFiles = Get-ChildItem $rulePacksDir -Recurse -Filter "*.rules.json" -File
    foreach ($rf in $ruleFiles) {
        $relRule = ($rf.FullName.Substring($RepoRoot.Length + 1)) -replace '\\', '/'
        try {
            $rObj = Get-Content $rf.FullName -Raw -Encoding UTF8 | ConvertFrom-Json
            $propNames = @($rObj.PSObject.Properties | ForEach-Object { $_.Name })
            $missingFields = @($requiredRuleFields | Where-Object { $propNames -notcontains $_ })
            if ($missingFields.Count -gt 0) {
                Fail "Rule pack '$relRule' missing required v2 fields: $($missingFields -join ', ')"
            } elseif ($rObj.schemaVersion -ne 2) {
                Fail "Rule pack '$relRule' schemaVersion must be 2 (got $($rObj.schemaVersion))."
            } else {
                Pass "Valid Rule Pack v2: $relRule"
            }

            foreach ($field in @("coreEntityIds", "extendedEntityIds", "assetNameTokens", "extendedAssetNameTokens", "textureNameTokens", "dialoguePortraitIds")) {
                $val = $rObj.$field
                if ($null -ne $val) {
                    foreach ($item in $val) {
                        $tok = [string]$item
                        if ($tok.Length -ge 5) {
                            [void]$guardedTokens.Add($tok)
                        }
                    }
                }
            }
        } catch {
            Fail "Invalid JSON in rule pack '$relRule': $_"
        }
    }
}

Write-Host "=== Portal locales and download links ==="
$manifestFile = Join-Path $RepoRoot "catalog/languages.json"
$portalDir = Join-Path $RepoRoot "locales/portal"
$languages = @(Get-Content $manifestFile -Raw -Encoding UTF8 | ConvertFrom-Json)
$seen = @{}
$keys = @($enProps.Keys | Where-Object { $_ -like 'portal.*' })
foreach ($language in $languages) {
    $tag = [string]$language.tag
    if ($tag -cnotmatch '^[a-z]{2,3}(-[A-Z][a-z]{3})?(-([A-Z]{2}|[0-9]{3}))?$' -or $seen.ContainsKey($tag)) {
        Fail "Invalid or duplicate language tag: $tag"
        continue
    }
    $seen[$tag] = $true
    if (-not $language.name -or -not $language.english -or ($language.dir -and $language.dir -notin 'ltr','rtl')) {
        Fail "Invalid language metadata: $tag"
    }
    $baseLocale = $tag -in 'en-US','zh-CN'
    $localePath = if ($baseLocale) { Join-Path $RepoRoot "locales/$tag.json" } else { Join-Path $portalDir "$tag.json" }
    $data = Get-Content $localePath -Raw -Encoding UTF8 | ConvertFrom-Json
    $entries = @($data.PSObject.Properties | Where-Object { -not $baseLocale -or $_.Name -like 'portal.*' })
    if ($entries.Count -ne $keys.Count) { Fail "Unexpected number of website keys in $tag" }
    foreach ($entry in $entries) {
        $key = $entry.Name
        if ($key -cnotin $keys -or $entry.Value -isnot [string] -or [string]::IsNullOrWhiteSpace($entry.Value)) {
            Fail "Unknown or empty translation: $tag/$key"
            continue
        }
        $pattern = '\{\d+\}|BepInEx 5|Windows x64|FTK\.exe|Vortex|Mod Organizer 2|GitHub|FOMOD|ZIP|F8|F9'
        $expected = ([regex]::Matches($enProps[$key], $pattern) | ForEach-Object { $_.Value } | Sort-Object) -join ','
        $found = ([regex]::Matches($entry.Value, $pattern) | ForEach-Object { $_.Value } | Sort-Object) -join ','
        if ($expected -cne $found) { Fail "Technical name or placeholder mismatch: $tag/$key" }
    }
}
foreach ($file in Get-ChildItem -LiteralPath $portalDir -File -Filter '*.json') {
    if (-not $seen.ContainsKey($file.BaseName)) { Fail "Unlisted translation file: $($file.Name)" }
}
if (-not $seen['en-US'] -or -not $seen['zh-CN']) { Fail 'Missing base language in manifest' }
$games = (Get-Content $gamesPath -Raw -Encoding UTF8 | ConvertFrom-Json).games
foreach ($game in $games) {
    foreach ($prop in 'standaloneUrl','fomodUrl') {
        $href = $game.$prop
        if ($href -and (-not $href.StartsWith("https://github.com/") -or -not $href.Contains("/releases/download/v$($game.version)/"))) {
            Fail "Release version or host mismatch: $($game.id)/$prop"
        }
    }
}
if (-not $failed) { Pass "Checked $($languages.Count) portal locales, $($keys.Count) messages each, and release links." }


Write-Host "=== 4. Zero-Leak Sanitization Guardrail ==="
if ($guardedTokens.Count -gt 0) {
    $scanExts = @(".cs", ".md", ".json", ".html", ".css", ".js", ".yml", ".yaml", ".ps1")
    $publicFiles = Get-ChildItem $RepoRoot -Recurse -File | Where-Object {
        $rel = ($_.FullName.Substring($RepoRoot.Length + 1)) -replace '\\', '/'
        ($scanExts -contains $_.Extension.ToLowerInvariant()) -and
        ($rel -notlike "rule-packs/*") -and
        ($rel -notlike ".git/*") -and
        ($rel -notlike "*/bin/*") -and
        ($rel -notlike "*/obj/*") -and
        ($rel -notlike "dist/*") -and
        ($rel -notlike "_site/*")
    }

    $leakCount = 0
    foreach ($pf in $publicFiles) {
        $text = [System.IO.File]::ReadAllText($pf.FullName, [System.Text.Encoding]::UTF8)
        foreach ($tok in $guardedTokens) {
            if ($text.IndexOf($tok, [System.StringComparison]::OrdinalIgnoreCase) -ge 0) {
                $rel = ($pf.FullName.Substring($RepoRoot.Length + 1)) -replace '\\', '/'
                Fail "Sanitization leak detected in public file '$rel' (matched guarded rule token)."
                $leakCount++
                break
            }
        }
    }
    if ($leakCount -eq 0) {
        Pass "Zero guarded rule tokens leaked across $($publicFiles.Count) public files."
    }
} else {
    Pass "No guarded tokens found in rule-packs/."
}

Write-Host "=== 5. Portal Integrity Check ==="
foreach ($pfRel in @(
    "portal\index.html", "portal\styles.css", "portal\app.js", "portal\i18n.js", "portal\horizon.js",
    "portal\fonts\reading.woff2", "portal\fonts\song.woff2", "portal\fonts\sans.woff2",
    "portal\fonts\reading-OFL.txt", "portal\fonts\song-OFL.txt", "portal\fonts\sans-OFL.txt", "portal\fonts\README.txt"
)) {
    $fp = Join-Path $RepoRoot $pfRel
    if ((Test-Path $fp) -and ((Get-Item $fp).Length -gt 0)) {
        Pass "Portal file ready: $($pfRel -replace '\\', '/')"
    } else {
        Fail "Missing or empty portal file: $($pfRel -replace '\\', '/')"
    }
}

if ($failed) {
    Write-Host "Platform validation FAILED." -ForegroundColor Red
    exit 1
}

Write-Host "All platform checks PASSED." -ForegroundColor Green
exit 0
