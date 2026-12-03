param([Parameter(Mandatory)][string]$IconPath,[Parameter(Mandatory)][string]$SdkPath,[Parameter(Mandatory)][string]$JavaPath,[Parameter(Mandatory)][string]$GradlePath,[string]$Python='py',[switch]$SkipPrepare)
$ErrorActionPreference='Stop'
Set-Location -LiteralPath (Join-Path $PSScriptRoot '..')
if(!$SkipPrepare){& $Python -3 tools/prepare-v077.py --icon $IconPath;if($LASTEXITCODE){throw 'Preparation failed'}}
$env:JAVA_HOME=$JavaPath;$env:ANDROID_HOME=$SdkPath
New-Item -ItemType Directory -Force build-cache/mobile-signing,verification-v077 | Out-Null
if(!(Test-Path build-cache/mobile-signing/debug.keystore)){& (Join-Path $JavaPath 'bin/keytool.exe') -genkeypair -keystore build-cache/mobile-signing/debug.keystore -storepass android -keypass android -alias androiddebugkey -dname 'CN=Contra HD Local Build' -keyalg RSA -keysize 2048 -validity 10000;if($LASTEXITCODE){throw 'Signing key creation failed'}}
$aapt=Join-Path $SdkPath 'build-tools/35.0.0/aapt2.exe'
& $GradlePath -p mobile/android-v077 :app:assembleRelease :app:lintRelease --console=plain --no-daemon --max-workers=3 "-Pandroid.aapt2FromMavenOverride=$aapt" *> verification-v077/android-build.log
if($LASTEXITCODE){Get-Content verification-v077/android-build.log -Tail 40;throw 'Android build failed'}
Copy-Item mobile/android-v077/app/build/outputs/apk/release/app-release.apk dist/ContraHD-Android-v077.apk -Force
& (Join-Path $SdkPath 'build-tools/35.0.0/apksigner.bat') verify --verbose --print-certs dist/ContraHD-Android-v077.apk *> verification-v077/apk-signature.txt
if($LASTEXITCODE){throw 'APK verification failed'}
Write-Output 'PC: dist/ContraHD-PC-v077/ContraHD.exe; Android: dist/ContraHD-Android-v077.apk; iOS source: mobile/ios-v077'
