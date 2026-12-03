$ErrorActionPreference='Stop'
$taskRoot=(Resolve-Path (Join-Path $PSScriptRoot '..')).Path
Set-Location -LiteralPath $taskRoot
Remove-Item Env:ELECTRON_RUN_AS_NODE -ErrorAction SilentlyContinue
foreach($target in @('pc','mobile')){
    $env:TEST_MOBILE=if($target -eq 'mobile'){'1'}else{'0'}
    foreach($fault in @('normal','hd-fail','hd-stall','core-fail','audio-stall')){
        $env:TEST_FAULT=$fault
        $tag="$target-$fault"
        Start-Process -FilePath './pc-runtime/electron.exe' -ArgumentList @('tools/test-v025-recovery.cjs') -WindowStyle Hidden -Wait -RedirectStandardOutput "build-cache/v025-$tag-out.txt" -RedirectStandardError "build-cache/v025-$tag-error.txt"
        $result=Get-Content -LiteralPath "verification-v025/$tag/report.json" -Raw -Encoding UTF8 | ConvertFrom-Json
        if(!$result.passed){throw "$tag failed: $($result.failure)"}
        Write-Output "$tag passed ($($result.checks.Count) checks)"
    }
}
