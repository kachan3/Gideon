param(
    [string]$SourceRoot = '',
    [string]$OutputDirectory = $PSScriptRoot
)
$ErrorActionPreference = 'Stop'
$buildArgs = @((Join-Path $PSScriptRoot 'build.mjs'), '--out', $OutputDirectory)
if ($SourceRoot) { $buildArgs += @('--source', $SourceRoot) }
& node @buildArgs
if ($LASTEXITCODE -ne 0) { throw 'No se pudo actualizar Gideon Wiki.' }
