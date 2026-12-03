from pathlib import Path
import struct,os,json
root=Path(__file__).resolve().parents[1]/'build-cache/android-runtime-check/emulator/emulator'
dirs=[root,root/'lib64',root/'lib64/qt/lib',root/'qemu/windows-x86_64',Path(os.environ['WINDIR'])/'System32']
lookup={f.name.lower():f for d in dirs for f in d.glob('*.dll')}
def imports(path):
 b=path.read_bytes();pe=struct.unpack_from('<I',b,0x3c)[0];sections=struct.unpack_from('<H',b,pe+6)[0];optsize=struct.unpack_from('<H',b,pe+20)[0];opt=pe+24;magic=struct.unpack_from('<H',b,opt)[0];dd=opt+(112 if magic==523 else 96);rva,size=struct.unpack_from('<II',b,dd+8);sec=opt+optsize
 def offset(r):
  for i in range(sections):
   vs,va,rs,raw=struct.unpack_from('<IIII',b,sec+i*40+8)
   if va<=r<va+max(vs,rs):return raw+r-va
  return r
 if not rva:return []
 start=offset(rva);names=[]
 for pos in range(start,min(start+size,len(b)-20),20):
  row=struct.unpack_from('<IIIII',b,pos)
  if not any(row):break
  j=offset(row[3]);names.append(b[j:b.index(0,j)].decode())
 return names
done=set();missing=[]
def walk(path):
 if path.name.lower() in done:return
 done.add(path.name.lower())
 for name in imports(path):
  if name.lower().startswith(('api-ms-','ext-ms-')):continue
  p=lookup.get(name.lower())
  if p:walk(p)
  else:missing.append({'needed_by':path.name,'missing':name})
walk(root/'qemu/windows-x86_64/qemu-system-x86_64-headless.exe');print(json.dumps({'checked':len(done),'missing':missing},indent=2))
