from pathlib import Path
import requests,json
out=Path(__file__).resolve().parents[1]/'verification-v027';out.mkdir(exist_ok=True)
payload={'jsonrpc':'2.0','id':1,'method':'tools/call','params':{'name':'doubao_status','arguments':{}}}
try:
 r=requests.post('http://127.0.0.1:8878/mcp',json=payload,headers={'Accept':'application/json, text/event-stream'},timeout=6)
 result={'http_status':r.status_code,'body':r.text[:5000]}
except requests.RequestException as e:result={'connected':False,'error':str(e)}
(out/'doubao-status.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf-8');print(json.dumps(result,ensure_ascii=False))
