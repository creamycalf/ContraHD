from collections import defaultdict
import sys
from pathlib import Path
def fields(buf):
 i=0
 def var():
  nonlocal i
  v=0;n=0
  while True:
   b=buf[i];i+=1;v|=(b&127)<<n;n+=7
   if b<128:return v
 while i<len(buf):
  j=var();t=j&7
  if not t:v=var()
  else:
   n=var() if t==2 else {1:8,5:4}[t]
   v=buf[i:i+n];i+=n
  yield j>>3,v
for f in Path(sys.argv[1]).glob('trace*.json'):
 names={};stacks=defaultdict(list);tracks={};events=[];marks=[]
 for _,b in fields(f.read_bytes()):
  p=dict(fields(b));seq=p.get(10)
  if 12 in p:
   for k,l in fields(p[12]):
    if k==2:
     row=dict(fields(l));names[seq,row[1]]=row[2]
  if 59 in p:
   row=dict(fields(p[59]))
   if 11 in row:tracks[seq]=dict(fields(row[11])).get(11)
  if 11 not in p:continue
  q=dict(fields(p[11]));kind=q.get(9);track=q.get(11,tracks.get(seq,seq));ts=p.get(8,0)//1000
  name=q.get(23,names.get((seq,q.get(10)),b'?'))
  if name.startswith(b'frame117'):marks.append((ts,name,track))
  if kind==1:stacks[track].append((ts,name,seq))
  if kind==2 and stacks[track]:
   prev,n,s=stacks[track].pop()
   if ts-prev>1000:events.append((ts-prev,prev,n,s,track))
 print(f.name,len(marks),marks[:2])
 if not marks:continue
 dur,t,u,id=max((b[0]-a[0],a[0],b[0],a[2]) for a,b in zip(marks,marks[1:]))
 print(dur,[a[1] for a in marks if t<=a[0]<=u])
 for d,start,n,s,tr in sorted([e for e in events if e[1]<=u and e[1]+e[0]>=t and e[0]<160000],reverse=True)[:24]:
  print('*' if tr==id else ' ',s,start-t,d,n)
