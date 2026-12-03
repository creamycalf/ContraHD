$ErrorActionPreference = 'Stop'
$taskWorkspace = Split-Path -Parent $PSScriptRoot
Set-Location -LiteralPath $taskWorkspace
Remove-Item Env:ELECTRON_RUN_AS_NODE -ErrorAction SilentlyContinue
$taskResults = @()
foreach ($taskMode in @('ui','package-ui','fallback')) {
    $taskStarted = Get-Date
    $taskProcess = Start-Process -FilePath (Join-Path $taskWorkspace 'pc-runtime/electron.exe') -ArgumentList 'tools/run-campaign-atmosphere-v043.cjs',("--mode=" + $taskMode) -WorkingDirectory $taskWorkspace -WindowStyle Hidden -RedirectStandardOutput (Join-Path $taskWorkspace ("verification-v043/" + $taskMode + '.stdout.log')) -RedirectStandardError (Join-Path $taskWorkspace ("verification-v043/" + $taskMode + '.stderr.log')) -PassThru
    $taskProcess.WaitForExit()
    $taskReport = Join-Path $taskWorkspace ("verification-v043/" + $taskMode + '-report.json')
    if (!(Test-Path -LiteralPath $taskReport) -or (Get-Item -LiteralPath $taskReport).LastWriteTime -lt $taskStarted) { throw ("No fresh report: " + $taskMode) }
    $taskData = Get-Content -LiteralPath $taskReport -Raw -Encoding UTF8 | ConvertFrom-Json
    if (!$taskData.passed) { throw ("UI failed: " + $taskMode) }
    $taskResults += $taskMode
}
@{passed=$true;modes=$taskResults} | ConvertTo-Json | Set-Content -LiteralPath (Join-Path $taskWorkspace 'verification-v043/ui-suite.json') -Encoding UTF8
