$ErrorActionPreference='Stop'
Set-Location (Split-Path $PSScriptRoot -Parent)
$env:ELECTRON_RUN_AS_NODE=$null
$rows=@()
foreach($round in 1..3){
  foreach($mode in @('baseline','boot')){
    $p=Start-Process -FilePath .\pc-runtime\electron.exe -ArgumentList '.\tools\run-loading-v047.cjs',"--mode=$mode" -WorkingDirectory (Get-Location).Path -WindowStyle Hidden -Wait -PassThru -RedirectStandardOutput "verification-v047/bench-$round-$mode.stdout.log" -RedirectStandardError "verification-v047/bench-$round-$mode.stderr.log"
    if($p.ExitCode -ne 0){throw "Benchmark failed $mode"}
    $report=Get-Content "verification-v047/boot-$mode.json" -Raw -Encoding utf8 | ConvertFrom-Json
    Copy-Item "verification-v047/boot-$mode.json" "verification-v047/bench-$round-$mode.json"
    $bytes=($report.resources | Measure-Object -Property bytes -Sum).Sum
    $rows+=@{round=$round;mode=$mode;ms=$report.ms;decodedResourceBytes=$bytes}
    Write-Output "$round $mode $($report.ms) ms $bytes bytes"
  }
}
$rows | ConvertTo-Json -Depth 5 | Set-Content verification-v047/benchmarks.json -Encoding utf8
foreach($mode in @('visual','features','ui','fallback','metadata-fallback','atlas-parity-reference','atlas-parity-prepared')){
  $p=Start-Process -FilePath .\pc-runtime\electron.exe -ArgumentList '.\tools\run-loading-v047.cjs',"--mode=$mode" -WorkingDirectory (Get-Location).Path -WindowStyle Hidden -Wait -PassThru -RedirectStandardOutput "verification-v047/$mode.stdout.log" -RedirectStandardError "verification-v047/$mode.stderr.log"
  if($p.ExitCode -ne 0){throw "Verification failed $mode"}
  Write-Output "$mode passed"
}
