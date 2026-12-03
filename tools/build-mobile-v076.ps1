param([string]$SdkPath=$env:ANDROID_HOME,[string]$JavaHome=$env:JAVA_HOME,[string]$GradlePath,[string]$PythonPath='python',[ValidateSet(3,99)][int]$DefaultLives=3,[switch]$SkipPrepare,[switch]$Offline)
$ErrorActionPreference='Stop'
$projectPath=(Resolve-Path (Join-Path $PSScriptRoot '..')).Path
Set-Location -LiteralPath $projectPath
$nearbyTools=Join-Path $projectPath '../../../AOE2/local-tools'
if(!$SdkPath){$SdkPath=$env:ANDROID_SDK_ROOT}
if(!$SdkPath -and (Test-Path (Join-Path $nearbyTools 'android-sdk'))){$SdkPath=(Resolve-Path (Join-Path $nearbyTools 'android-sdk')).Path}
if(!$SdkPath){throw 'Set ANDROID_HOME or pass -SdkPath (Android SDK platforms/android-36, build-tools/35.0.0).'}
if(!$JavaHome){$JavaHome=(Get-ChildItem (Join-Path $nearbyTools 'native/jdk21') -Directory -ErrorAction SilentlyContinue|Where-Object {Test-Path (Join-Path $_.FullName 'bin/java.exe')}|Select-Object -First 1).FullName}
if(!$JavaHome){throw 'Set JAVA_HOME or pass -JavaHome (JDK17 or21).'}
if(!$GradlePath){$GradlePath=(Get-Command gradle.bat -ErrorAction SilentlyContinue).Source}
if(!$GradlePath){$candidate=Join-Path $nearbyTools 'native/gradle/gradle-8.13/bin/gradle.bat';if(Test-Path $candidate){$GradlePath=(Resolve-Path $candidate).Path}}
if(!$GradlePath){throw 'Install Gradle8.13 and pass -GradlePath or add gradle.bat to PATH.'}
$env:JAVA_HOME=$JavaHome;$env:ANDROID_HOME=$SdkPath
$env:ANDROID_USER_HOME=Join-Path $projectPath 'build-cache/mobile-android-user';$env:GRADLE_USER_HOME=Join-Path $projectPath 'build-cache/mobile-gradle-home'
$nearbyCache=Join-Path $nearbyTools 'gradle-home/caches';if(Test-Path $nearbyCache){$env:GRADLE_RO_DEP_CACHE=(Resolve-Path $nearbyCache).Path}
New-Item -ItemType Directory -Force 'verification-v076-mobile','build-cache/mobile-signing',$env:ANDROID_USER_HOME,$env:GRADLE_USER_HOME,'dist'|Out-Null
if(!$SkipPrepare){
 & $PythonPath 'tools/prepare-mobile-v076.py' --lives $DefaultLives;if($LASTEXITCODE){throw 'Asset preparation failed'}
 $node=(Get-Command node.exe -ErrorAction SilentlyContinue).Source
 if($node){& $node 'tools/transform-mobile-v076.cjs'}else{$env:ELECTRON_RUN_AS_NODE='1';& './pc-runtime/electron.exe' 'tools/transform-mobile-v076.cjs';Remove-Item Env:ELECTRON_RUN_AS_NODE -ErrorAction SilentlyContinue};if($LASTEXITCODE){throw 'JS transform failed'}
}
& $PythonPath 'tools/prepare-android-v076.py';if($LASTEXITCODE){throw 'Android shell preparation failed'}
[IO.File]::WriteAllText((Join-Path $projectPath 'mobile/android-v076/local.properties'),"sdk.dir=$($SdkPath.Replace('\','/').Replace(':','\:'))`n",[Text.Encoding]::ASCII)
$keystore=Join-Path $projectPath 'build-cache/mobile-signing/debug.keystore'
if(!(Test-Path $keystore)){& (Join-Path $JavaHome 'bin/keytool.exe') -genkeypair -keystore $keystore -storepass android -keypass android -alias androiddebugkey -dname 'CN=Contra HD Local Build' -keyalg RSA -keysize 2048 -validity 10000;if($LASTEXITCODE){throw 'Local signing key generation failed'}}
$buildArgs=@('-p','mobile/android-v076',':app:assembleRelease',':app:lintRelease','--console=plain','--no-daemon','--max-workers=3');if($Offline){$buildArgs+='--offline'}
$ErrorActionPreference='Continue'
& $GradlePath @buildArgs *> 'verification-v076-mobile/android-build.log'
$buildExit=$LASTEXITCODE
$ErrorActionPreference='Stop'
if($buildExit){Get-Content 'verification-v076-mobile/android-build.log' -Tail 65;throw 'Android build failed'}
Copy-Item -LiteralPath 'mobile/android-v076/app/build/outputs/apk/release/app-release.apk' -Destination 'dist/ContraHD-Android-v076.apk' -Force
& (Join-Path $SdkPath 'build-tools/35.0.0/apksigner.bat') verify --verbose --print-certs 'dist/ContraHD-Android-v076.apk' *> 'verification-v076-mobile/apk-signature.txt';if($LASTEXITCODE){throw 'Signature verification failed'}
& (Join-Path $SdkPath 'build-tools/35.0.0/aapt.exe') dump badging 'dist/ContraHD-Android-v076.apk' *> 'verification-v076-mobile/apk-badging.txt';if($LASTEXITCODE){throw 'APK metadata verification failed'}
Get-Item -LiteralPath 'dist/ContraHD-Android-v076.apk'|Select-Object FullName,Length
& $PythonPath 'tools/verify-apk-v076.py' --sdk $SdkPath
if($LASTEXITCODE){throw 'APK content verification failed'}
