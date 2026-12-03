$ErrorActionPreference='Stop'
Set-Location (Split-Path $PSScriptRoot -Parent)
$env:ELECTRON_RUN_AS_NODE=$null
$rows=@()
foreach($round in 1..3){
 foreach($mode in @('baseline','boot')){
  Start-Process .\pc-runtime\electron.exe -ArgumentList '.\tools\run-modern-v048.cjs',"--mode=$mode" -WorkingDirectory (Get-Location).Path -WindowStyle Hidden -Wait -RedirectStandardOutput "verification-v048/bench-$round-$mode.stdout.log" -RedirectStandardError "verification-v048/bench-$round-$mode.stderr.log"
  if(Test-Path "verification-v048/error-$mode.txt"){throw "Benchmark failed $mode"}
  $r=Get-Content "verification-v048/boot-$mode.json" -Raw -Encoding utf8 | ConvertFrom-Json
  Copy-Item "verification-v048/boot-$mode.json" "verification-v048/bench-$round-$mode.json"
  $rows+=@{round=$round;mode=$mode;ms=$r.ms;bytes=($r.resources | Measure-Object bytes -Sum).Sum}
  Write-Output "$round $mode $($r.ms) ms"
 }
}
$rows | ConvertTo-Json -Depth 5 | Set-Content verification-v048/benchmarks.json -Encoding utf8
foreach($mode in @('render-baseline','render-new')){
 Start-Process .\pc-runtime\electron.exe -ArgumentList '.\tools\run-modern-v048.cjs',"--mode=$mode" -WorkingDirectory (Get-Location).Path -WindowStyle Hidden -Wait -RedirectStandardOutput "verification-v048/$mode.stdout.log" -RedirectStandardError "verification-v048/$mode.stderr.log"
 if(Test-Path "verification-v048/error-$mode.txt"){throw "Render benchmark failed $mode"}
 Write-Output "$mode finished"
}
