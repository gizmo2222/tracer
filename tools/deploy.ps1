<#
.SYNOPSIS
Uploads Tracer to metacrystal.com/tracer.html, and the two old pages' redirects, then checks each live file.

.DESCRIPTION
Uploads index.html as tracer.html, and redirects\number-tracer.html and redirects\letter-tracer.html
under their own names, so the old addresses open Tracer with their set chosen (N22). Uses the SSH login
already set up for the metacrystal.com site (the metacrystal-dh host in $HOME\.ssh\config), so this repo
holds no deploy secret. The server's host keys are pinned in .github\known_hosts. It deploys only a clean
main that matches origin/main, so what is live is always a pushed commit that passed CI. Exits 1 on any
failure.

.PARAMETER HostAlias
The SSH host to upload to, as named in $HOME\.ssh\config. Default metacrystal-dh.

.PARAMETER RemoteDir
The folder the pages go in, relative to the login's home folder. Default metacrystal.com.

.PARAMETER BaseUrl
The live address of that folder, to check each page after the upload. Default https://metacrystal.com.

.PARAMETER WhatIf
Runs the checks and shows the uploads without doing them.

.EXAMPLE
powershell -ExecutionPolicy Bypass -File tools\deploy.ps1 -WhatIf
#>
[CmdletBinding(SupportsShouldProcess = $true)]
param(
    [string]$HostAlias = 'metacrystal-dh',
    [string]$RemoteDir = 'metacrystal.com',
    [string]$BaseUrl = 'https://metacrystal.com'
)

function Stop-Deploy([string]$Why) {
    [Console]::Error.WriteLine("deploy: $Why")
    exit 1
}

$repo = (git rev-parse --show-toplevel 2>$null)
if (-not $repo) { Stop-Deploy 'not in a git repo' }
$repo = $repo.Trim()
# Local file (from the repo root) and the name it is served under
$files = [ordered]@{
    'index.html'                   = 'tracer.html'
    'redirects/number-tracer.html' = 'number-tracer.html'
    'redirects/letter-tracer.html' = 'letter-tracer.html'
}
foreach ($f in $files.Keys) {
    if (-not (Test-Path (Join-Path $repo $f))) { Stop-Deploy "$f is missing" }
}
$hosts = Join-Path $repo '.github/known_hosts'
if (-not (Test-Path $hosts)) { Stop-Deploy '.github/known_hosts is missing' }

$branch = (git -C $repo rev-parse --abbrev-ref HEAD).Trim()
if ($branch -ne 'main') { Stop-Deploy "on branch $branch; deploy only from main" }
if (git -C $repo status --porcelain) { Stop-Deploy 'the working tree has changes; commit or stash them' }
git -C $repo fetch --quiet origin main 2>$null
if ($LASTEXITCODE -ne 0) { Stop-Deploy 'cannot fetch origin main' }
$head = (git -C $repo rev-parse HEAD).Trim()
$remote = (git -C $repo rev-parse origin/main).Trim()
if ($head -ne $remote) { Stop-Deploy "main ($head) does not match origin/main ($remote); push or pull first" }

$puts = foreach ($f in $files.Keys) { "put `"$(Join-Path $repo $f)`" `"$RemoteDir/$($files[$f])`"" }
$batch = $puts -join "`n"
if (-not $PSCmdlet.ShouldProcess("$HostAlias`:$RemoteDir", "upload $($files.Values -join ', ') ($($head.Substring(0, 7)))")) {
    foreach ($p in $puts) { Write-Output "would run: $p" }
    exit 0
}

$batchFile = [System.IO.Path]::GetTempFileName()
try {
    [System.IO.File]::WriteAllText($batchFile, $batch + "`n")
    & sftp -b $batchFile -o BatchMode=yes -o "UserKnownHostsFile=$hosts" -o StrictHostKeyChecking=yes $HostAlias
    if ($LASTEXITCODE -ne 0) { Stop-Deploy "sftp failed (exit $LASTEXITCODE)" }
} finally {
    Remove-Item $batchFile -Force -ErrorAction SilentlyContinue
}

# TLS 1.2 is not on by default in Windows PowerShell 5.1.
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
foreach ($f in $files.Keys) {
    $url = "$BaseUrl/$($files[$f])"
    $live = [System.IO.Path]::GetTempFileName()
    try {
        Invoke-WebRequest -Uri "$url`?v=$head" -OutFile $live -UseBasicParsing -ErrorAction Stop
        $want = (Get-FileHash (Join-Path $repo $f) -Algorithm SHA256).Hash
        $got = (Get-FileHash $live -Algorithm SHA256).Hash
        if ($want -ne $got) { Stop-Deploy "$url does not match $f (live $got, local $want)" }
    } catch {
        Stop-Deploy "cannot fetch $url ($($_.Exception.Message))"
    } finally {
        Remove-Item $live -Force -ErrorAction SilentlyContinue
    }
    Write-Output "checked $url"
}
Write-Output "deployed $($head.Substring(0, 7)) to $BaseUrl/tracer.html"
