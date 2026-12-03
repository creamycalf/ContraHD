param([switch]$Offline)
$ErrorActionPreference='Stop'
$projectPath=(Resolve-Path (Join-Path $PSScriptRoot '..')).Path
Set-Location -LiteralPath $projectPath
$sdkPath='E:\workspace\codexworkspace\AOE2\local-tools\android-sdk'
$jdkPath='E:\workspace\codexworkspace\AOE2\local-tools\native\jdk21\jdk-21.0.13+9'
$gradlePath='E:\workspace\codexworkspace\AOE2\local-tools\native\gradle\gradle-8.13\bin\gradle.bat'
$pythonPath='C:\Users\Administrator\AppData\Local\hermes\hermes-agent\venv\Scripts\python.exe'
$env:JAVA_HOME=$jdkPath
$env:ANDROID_HOME=$sdkPath
$env:ANDROID_USER_HOME=Join-Path $projectPath 'build-cache\mobile-android-user'
$env:GRADLE_USER_HOME=Join-Path $projectPath 'build-cache\mobile-gradle-home'
$env:GRADLE_RO_DEP_CACHE='E:\workspace\codexworkspace\AOE2\local-tools\gradle-home\caches'
New-Item -ItemType Directory -Force 'build-cache/mobile-signing',$env:ANDROID_USER_HOME,$env:GRADLE_USER_HOME,'verification-v025-mobile','dist' | Out-Null
if(!(Test-Path -LiteralPath 'build-cache/mobile-gradle-home/seeded-local-cache.txt')){
    & $pythonPath 'tools/seed-mobile-cache.py'
    if($LASTEXITCODE){throw 'Supplementary cached dependencies could not be staged'}
}
& $pythonPath 'tools/prepare-mobile-v025.py'
if($LASTEXITCODE){throw 'Mobile asset staging failed'}
$env:ELECTRON_RUN_AS_NODE='1'
& './pc-runtime/electron.exe' 'tools/transform-mobile-v025.cjs'
if($LASTEXITCODE){throw 'Mobile syntax compatibility transform failed'}
Remove-Item Env:ELECTRON_RUN_AS_NODE -ErrorAction SilentlyContinue
Set-Content -LiteralPath 'mobile/android/local.properties' -Value "sdk.dir=$($sdkPath.Replace('\','/').Replace(':','\:'))" -Encoding ASCII
$ErrorActionPreference='Continue'
if(!(Test-Path -LiteralPath 'build-cache/mobile-signing/debug.keystore')){
    & "$jdkPath/bin/keytool.exe" -genkeypair -keystore 'build-cache/mobile-signing/debug.keystore' -storepass android -keypass android -alias androiddebugkey -dname 'CN=Contra HD Local Playtest' -keyalg RSA -keysize 2048 -validity 10000
    if($LASTEXITCODE){throw 'Playtest signing key generation failed'}
}
$buildArgs=@('-p','mobile/android',':app:assembleRelease',':app:lintRelease','--console=plain','--no-daemon','--max-workers=3')
if($Offline){$buildArgs+='--offline'}
& $gradlePath @buildArgs *> 'verification-v025-mobile/android-build.log'
if($LASTEXITCODE){Get-Content 'verification-v025-mobile/android-build.log' -Tail 70;throw 'Android build failed'}
$ErrorActionPreference='Stop'
Copy-Item -LiteralPath 'mobile/android/app/build/outputs/apk/release/app-release.apk' -Destination 'dist/ContraHD-Android-v025-99Lives.apk' -Force
& "$sdkPath/build-tools/35.0.0/apksigner.bat" verify --verbose --print-certs 'dist/ContraHD-Android-v025-99Lives.apk' *> 'verification-v025-mobile/apk-signature.txt'
if($LASTEXITCODE){throw 'APK signature verification failed'}
& "$sdkPath/build-tools/35.0.0/aapt.exe" dump badging 'dist/ContraHD-Android-v025-99Lives.apk' *> 'verification-v025-mobile/apk-badging.txt'
if($LASTEXITCODE){throw 'APK metadata verification failed'}
Get-Item -LiteralPath 'dist/ContraHD-Android-v025-99Lives.apk' | Select-Object FullName,Length
Get-FileHash -LiteralPath 'dist/ContraHD-Android-v025-99Lives.apk' -Algorithm SHA256 | Format-List
