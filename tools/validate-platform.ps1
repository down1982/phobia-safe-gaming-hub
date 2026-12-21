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
foreach ($pfRel in @("portal\index.html", "portal\styles.css", "portal\app.js")) {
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
