from pathlib import Path
import subprocess,time,urllib.request,urllib.error,json,hashlib
R=Path(__file__).resolve().parents[1];P=R/'dist/ContraHD-iPhone-Web-v076';Q=R/'verification-v076-mobile';port=18766
p=subprocess.Popen([str(P/'ContraHD-LocalServer.exe'),str(port)],stdout=subprocess.PIPE,stderr=subprocess.PIPE,creationflags=0x08000000)
report={'platform':'Windows local HTTP server, NOT Safari/iPhone','port':port}
base=f'http://127.0.0.1:{port}'
try:
 for _ in range(80):
  try:urllib.request.urlopen(base+'/pc-app/',timeout=2).read(1);break
  except (OSError,urllib.error.URLError):time.sleep(.1)
 else:raise RuntimeError('Server did not start')
 checked=0
 for row in json.loads((Q/'asset-manifest.json').read_text('utf8'))['files']:
  url=base+'/'+urllib.request.pathname2url(row['path']).replace('%5C','/')
  response=urllib.request.urlopen(url,timeout=30);body=response.read()
  expected=(P/'www'/row['path']).read_bytes();assert body==expected,row['path']
  if row['path']!='pc-app/index.html':assert hashlib.sha256(body).hexdigest()==row['sha256'],row['path']
  checked+=1
 for target,method in [('/%2e%2e/先读我.txt','GET'),('/pc-app/index.html','POST')]:
  target=urllib.parse.quote(target,safe='/%');request=urllib.request.Request(base+target,method=method)
  try:urllib.request.urlopen(request,timeout=5);raise RuntimeError('Expected403')
  except urllib.error.HTTPError as e:assert e.code==403
 request=urllib.request.Request(base+'/pc-app/index.html',method='HEAD');res=urllib.request.urlopen(request,timeout=5);assert not res.read() and int(res.headers['Content-Length'])==(P/'www/pc-app/index.html').stat().st_size
 report.update(passed=True,resourceResponsesVerified=checked,pathTraversalBlocked=True,writeMethodsBlocked=True,headWorks=True,physicalIPhoneTested=False)
finally:
 p.terminate();p.wait(timeout=5)
(Q/'iphone-web-server-test.json').write_text(json.dumps(report,indent=2),encoding='utf8');print(json.dumps(report),flush=True)
