<#
.SYNOPSIS
Zero-contact silent asset & assembly scanner for Unity Mono (BepInEx 5) games.

.DESCRIPTION
Reads a local, gitignored keyword file (one token per line), scans Assembly-CSharp.dll
(via Mono.Cecil.dll when present) and *_Data/*.assets using a fast zero-backtrack byte
scanner, writes a schema-valid Rule Pack v2 JSON file directly to -OutputPath, and prints
ONLY numeric counts to stdout so no raw trigger terms ever appear in logs or chats.
#>
param(
    [Parameter(Mandatory = $true)][string]$GameDir,
    [Parameter(Mandatory = $true)][string]$GameId,
    [Parameter(Mandatory = $true)][string]$GameTitleEn,
    [Parameter(Mandatory = $true)][string]$GameTitleZh,
    [Parameter(Mandatory = $true)][string]$CategoryCode,
    [Parameter(Mandatory = $true)][string]$KeywordsFile,
    [Parameter(Mandatory = $true)][string]$OutputPath,
    [string]$PackVersion = "0.1.0",
    [string]$VerifiedBy = "Volunteer + Silent Scanner"
)

$ErrorActionPreference = "Stop"

if (-not (Test-Path $GameDir)) {
    throw "Game directory not found: $GameDir"
}
if (-not (Test-Path $KeywordsFile)) {
    throw "Local keywords file not found: $KeywordsFile"
}

$keywords = @(
    Get-Content $KeywordsFile -Encoding UTF8 |
        ForEach-Object { $_.Trim() } |
        Where-Object { $_.Length -ge 3 -and -not $_.StartsWith("#") }
)
if ($keywords.Count -eq 0) {
    throw "Keywords file contains no usable tokens (minimum length 3)."
}

$dataDir = Get-ChildItem $GameDir -Directory -Filter "*_Data" | Select-Object -First 1
if (-not $dataDir) {
    throw "Could not locate Unity *_Data directory inside '$GameDir'."
}

$entityIds = New-Object 'System.Collections.Generic.HashSet[string]' ([System.StringComparer]::OrdinalIgnoreCase)
$assetTokens = New-Object 'System.Collections.Generic.HashSet[string]' ([System.StringComparer]::OrdinalIgnoreCase)

# 1. Optional Assembly-CSharp enum/type scan via BepInEx Mono.Cecil.dll
$cecilPath = Join-Path $GameDir "BepInEx\core\Mono.Cecil.dll"
$asmPath = Join-Path $dataDir.FullName "Managed\Assembly-CSharp.dll"
if ((Test-Path $cecilPath) -and (Test-Path $asmPath)) {
    Add-Type -Path $cecilPath
    $asm = [Mono.Cecil.AssemblyDefinition]::ReadAssembly($asmPath)
    foreach ($t in $asm.MainModule.Types) {
        if ($t.IsEnum) {
            foreach ($f in $t.Fields) {
                if (-not $f.IsLiteral) { continue }
                foreach ($kw in $keywords) {
                    if ($f.Name.IndexOf($kw, [System.StringComparison]::OrdinalIgnoreCase) -ge 0) {
                        [void]$entityIds.Add($f.Name)
                        break
                    }
                }
            }
        }
        foreach ($nt in $t.NestedTypes) {
            if (-not $nt.IsEnum) { continue }
            foreach ($f in $nt.Fields) {
                if (-not $f.IsLiteral) { continue }
                foreach ($kw in $keywords) {
                    if ($f.Name.IndexOf($kw, [System.StringComparison]::OrdinalIgnoreCase) -ge 0) {
                        [void]$entityIds.Add($f.Name)
                        break
                    }
                }
            }
        }
    }
}

# 2. Fast zero-backtrack ASCII token scan across Unity .assets files
Add-Type -TypeDefinition @"
using System;
using System.Collections.Generic;
using System.IO;
using System.Text;

public static class SilentByteScanner {
    private static bool IsTokenChar(byte b) {
        return (b >= 'a' && b <= 'z') || (b >= 'A' && b <= 'Z') || (b >= '0' && b <= '9') || b == '_' || b == '-' || b == '/';
    }

    public static List<string> Scan(string path, string[] keywords) {
        var result = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        byte[] data = File.ReadAllBytes(path);
        byte[][] lo = new byte[keywords.Length][];
        byte[][] hi = new byte[keywords.Length][];
        for (int k = 0; k < keywords.Length; k++) {
            lo[k] = Encoding.ASCII.GetBytes(keywords[k].ToLowerInvariant());
            hi[k] = Encoding.ASCII.GetBytes(keywords[k].ToUpperInvariant());
        }
        int len = data.Length;
        for (int k = 0; k < keywords.Length; k++) {
            byte[] kLo = lo[k];
            byte[] kHi = hi[k];
            int klen = kLo.Length;
            byte l0 = kLo[0], h0 = kHi[0];
            for (int i = 0; i <= len - klen; i++) {
                byte b = data[i];
                if (b != l0 && b != h0) continue;
                bool ok = true;
                for (int j = 1; j < klen; j++) {
                    byte c = data[i + j];
                    if (c != kLo[j] && c != kHi[j]) { ok = false; break; }
                }
                if (!ok) continue;
                int s = i;
                while (s > 0 && IsTokenChar(data[s - 1]) && (i - s) < 40) s--;
                int e = i + klen;
                while (e < len && IsTokenChar(data[e]) && (e - s) < 80) e++;
                if (e - s >= klen && e - s <= 80) {
                    result.Add(Encoding.ASCII.GetString(data, s, e - s));
                }
                i = e;
            }
        }
        var sorted = new List<string>(result);
        sorted.Sort(StringComparer.OrdinalIgnoreCase);
        return sorted;
    }
}
"@

$assetFiles = Get-ChildItem $dataDir.FullName -File -Filter "*.assets"
foreach ($af in $assetFiles) {
    $hits = [SilentByteScanner]::Scan($af.FullName, $keywords)
    foreach ($h in $hits) { [void]$assetTokens.Add($h) }
}

$sortedEntities = New-Object 'System.Collections.Generic.List[string]' ($entityIds)
$sortedEntities.Sort([System.StringComparer]::OrdinalIgnoreCase)
$sortedAssets = New-Object 'System.Collections.Generic.List[string]' ($assetTokens)
$sortedAssets.Sort([System.StringComparer]::OrdinalIgnoreCase)

$pack = [ordered]@{
    schemaVersion           = 2
    gameId                  = $GameId
    gameTitleEn             = $GameTitleEn
    gameTitleZh             = $GameTitleZh
    engine                  = "unity-mono-bepinex5"
    categoryCode            = $CategoryCode
    packVersion             = $PackVersion
    verificationStatus      = "draft"
    verifiedBy              = $VerifiedBy
    coreEntityIds           = $sortedEntities.ToArray()
    extendedEntityIds       = @()
    themedEntityIds         = @()
    assetNameTokens         = $sortedAssets.ToArray()
    extendedAssetNameTokens = @()
    textureNameTokens       = @()
    textKeys                = @()
    dialoguePortraitIds     = @()
}

$outParent = Split-Path -Parent $OutputPath
if ($outParent -and -not (Test-Path $outParent)) {
    New-Item -ItemType Directory -Force -Path $outParent | Out-Null
}

$json = $pack | ConvertTo-Json -Depth 5
[System.IO.File]::WriteAllText($OutputPath, $json, (New-Object System.Text.UTF8Encoding($false)))

# Print ONLY numeric counts to keep terminal/chat logs 100% zero-contact
Write-Host "Silent scan complete. Rule pack v2 written."
Write-Host "  categoryCode: $CategoryCode"
Write-Host "  coreEntityIds count: $($sortedEntities.Count)"
Write-Host "  assetNameTokens count: $($sortedAssets.Count)"
Write-Host "  assets scanned: $($assetFiles.Count)"
