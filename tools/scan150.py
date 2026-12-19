import subprocess as sp,re,sys
def git(*a):return sp.check_output(['git','-c','core.fsmonitor=false',*a])
base=sys.argv[1]
objs=git('rev-list','--objects','HEAD','^'+base).splitlines()
bad=[]
proc=sp.Popen(['git','cat-file','--batch'],stdin=sp.PIPE,stdout=sp.PIPE)
for line in objs:
 oid,_,name=line.partition(b' ')
 proc.stdin.write(oid+b'\n');proc.stdin.flush()
 _,kind,n=proc.stdout.readline().split()
 data=proc.stdout.read(int(n));proc.stdout.read(1)
 if kind==b'tree':continue
 if name in [b'mobile/android-v129/app/build.gradle',b'tools/prepare-new-art-android-trial.py']:
  data=re.sub(rb'''(?i)(?:keyPassword|storePassword)\s*[:=]?\s*["']android["']''',b'',data)
 if re.search(rb'\.(nes|fds|p12|pem|key|jks|keystore|pass|exe|apk|aab|msi|ipa|zip|7z|rar|env)$',name,re.I) or data.startswith((b'NES\x1a',b'MZ\x90\0',b'PK\x03\x04')) or re.search(rb'github_pat_[\w]{25,}|gh[pousr]_[\w]{25,}|-----BEGIN [A-Z ]*PRIVATE KEY-----|(?:token|password|secret|storePassword|keyPassword)\s*[:=]?\s*["\x27][^"\x27\r\n]{6,}["\x27]|TkVTG[A-Za-z0-9+/]{300}',data,re.I):
  bad.append((oid.decode(),name.decode(errors='replace')))
proc.stdin.close();proc.wait()
print(len(objs),len(bad),bad[:12])
sys.exit(bool(bad))
