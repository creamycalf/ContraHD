from pathlib import Path
import json,sys,numpy as np
from PIL import Image
base=Path('verification-current')
tag=sys.argv[1];out=base/(tag+'-summary')
report=json.loads((out/'metrics.json').read_text())
def load(folder,f='report'):return json.loads((base/folder/(f+'.json')).read_text(encoding='utf8'))
html="""<!doctype html><meta charset=utf-8><title>v117 · 现场对照</title>
<style>body{font:16px/1.6 system-ui;background:#0e1720;color:#e6edf2;max-width:1400px;margin:auto;padding:24px}img,video{width:100%;display:block}main{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}a,h2{color:#7fe2be}small{color:#bbccdb}table{border-collapse:collapse}td,th{border-bottom:1px solid #395362;text-align:left;padding:.4em 1em}summary{cursor:pointer;padding:12px;background:#182a37}section{margin:2rem 0}</style>
<h1>v117 · 开发预览与独立候选对照</h1>
<p>拉伸窗口 1920 × 1080，截图缩至 960 × 540。静帧与滚屏使用归档输入。实时统计单独采集。<a href="metrics.json">逐关坐标和测量数据</a></p>"""
def pic(folder,k,title):
 return f'<div>{title}<a href="../{folder}/{k}.jpg"><img loading=lazy src="../{folder}/{k}.jpg"></a></div>'
def media(k):
 return '<main>'+''.join(f'<div>{title}<video controls loop muted preload=metadata src="{side}-{k}.mp4"></video></div>' for side,title in [('dev','开发预览'),('pkg','独立候选')])+'</main>'
html+='<h2>第一关 · 方框左侧及下方</h2><a href="../v117-user-rocks.png">用户截图</a> · 同路线练习输入，方框开合状态与用户截图有别。<main>'
for folder,title in [('v117-before-alt','修复前 v116 R6 同机位'),(tag+'-alt-pkg-alt','独立候选'),(tag+'-alt-dev','开发预览'),(tag+'-alt-pkg-alt','独立候选稍后')]:
 name='alt-2820' if title!='独立候选稍后' else 'alt-2840'
 html+=pic(folder,name,title)
html+='</main>'+media('scroll')+'<small>每两帧取样，按 30 帧播放，时长约 3.23 秒。仅供观察滚动，未录声。</small>'
html+='<p><a href="rocks.json">岩壁亮度自相关</a>　比较方框左侧和底部的重复程度，固定采用旧版的峰值位移。</p>'
html+='<h2>第一关 · 固定相机树冠</h2>'+media('wind')+'<p>模拟暂停，按每秒 30 相位手动推进显示时钟，其他环境特效也在动。比较第 0 与第 60 张，统计 RGB 平均绝对变化超过 20 的像素数。</p>'
for side,label in [('dev','预览'),('pkg','候选')]:
 folder=tag+'-normal-live-'+side+('' if side=='dev' else '-normal-live')
 a,b=[np.asarray(Image.open(base/folder/f'wind{i}.jpg'),float) for i in [0,60]]
 diff=np.abs(a-b).mean(2)
 counts=[int((z>20).sum()) for z in (diff[60:174],diff[240:300,160:880],diff[310:370,160:880])]
 report[side]['windCounts']=counts
 motion=load(folder,'motion117')
 spans=[[a['range'][1]-a['range'][0] for a in motion[k]] for k in ['leaf','ground']]
 html+=f'<p>{label}　<a href="../{folder}/motion117.json">逐帧垂直位移范围</a>　叶区 {spans[0]}，地表 {spans[1]}，单位为截图像素。</p>'
 html+=f'<p>{label}　树冠区 {counts[0]} / 109440　草沿区 {counts[1]} / 43200　岩面区 {counts[2]} / 43200。压缩与粒子可能产生非零差分。</p>'
html+='<h2>第三关 · 靴底与平台</h2>'
for k in ['3-01200','3-02340','3-02910','3-03600']:
 html+='<main>'+pic('v116-r6-pkg',k,'v116 R6 · '+k)+pic(tag+'-pkg',k,'独立候选')+'</main>'
html+='<main>'+pic('v117-r2-dev','3-03270','Boss 入口 · 相机修正前')+pic(tag+'-pkg','3-03270','相机修正后')+'</main>'
html+='<h2>实时时间 · 毫秒</h2><p>相邻模拟帧发生推进的刷新间隔，包含一次刷新追赶多个模拟帧的情况。冷测为每端独立进程，依次进入第一、五、三、七关。热测额外采集第一关风动。战斗为归档输入，段间离线定位，段内恢复正常刷新。</p><table><tr><th>环境</th><th>区段</th><th>平均</th><th>P95</th><th>P99</th><th>最差</th><th>帧号</th></tr>'
for side,label in [('dev','开发'),('pkg','候选')]:
 r=report[side]
 def row(name,stats,f):
  global html
  html+='<tr><td>'+label+'</td><td>'+name+'</td>'+''.join(f'<td>{x:.2f}</td>' for x in stats)+f'<td>{f}</td></tr>'
 for mode,title in [('-speed-normal-live','冷测'),('-normal-live','热测')]:
  for k,a in r[mode].items():row(title+' 第'+k+'关',a['ms'],a['worst'])
 folder=tag+'-battle-'+side+('' if side=='dev' else '-battle')
 battle=load(folder);assert not battle.get('error')
 r['combat']={}
 for k in ['0','10100','11700']:
  a=battle[k][1:];t=np.array([v[1] for v in a]);ms=np.round([t.mean(),*np.percentile(t,[95,99]),t.max()],2).tolist()
  worst=a[t.argmax()][0];row('战斗 '+k,ms,worst)
  r['combat'][k]=dict(ms=ms,worst=worst,peakTickPaintFlushSaveUpload=[round(max(v[j] for v in a),2) for j in range(2,7)],longFrames=[v[:2] for v in a if v[1]>25])
html+='</table><h2>转场 · 最长刷新间隔</h2>'
for side in ['dev','pkg']:
 t=report[side]['-timing'];assert not t.get('error') and len(t['transitions'])==7
 html+='<p>'+side+'　'+'　'.join('%d→%d　%.1f ms'%(x['stage'],x['stage']+1,x['maxPresentGap']) for x in t['transitions'])+'</p>'
html+='<h2>八关 · 原生背景与高清同帧</h2><p>每格左边为高清，右边为原生背景，青线标示脚底估计位置。二、四关仅供透视观察。自动颜色边缘会选到装饰、前沿或阴影，不能当作判定线。坐标清单依次为世界 X、相机 Y、靴底屏幕 Y、原生色边 Y、高清色边 Y。</p>'
for side in ['dev','pkg']:
 d=tag+'-'+side
 html+=f'<details><summary>{side} 落脚裁图</summary><a href="../{d}/edges117.json">坐标清单</a><img loading=lazy src="../{d}/feet117.jpg"></details>'
html+='<h2>静态台面核对</h2><p>青色表示原生图块对应的台面及两端，橙色为动作图靴底，紫色为附近色边。每张均为同帧叠线。每关的色边偏差只反映亮度或色彩变化，可能与真正的接触面不同。取样未覆盖整段端点。</p>'
for side in ['dev','pkg']:
 d=tag+'-'+side;lines=load(d,'lines117')
 html+=f'<details><summary>{side} 静态地面逐点叠图</summary><a href="../{d}/lines117.json">测量及未匹配位置</a><main>'
 for st,entry in lines.items():
  for k in entry.get('overlays',[]):html+=pic(d,'lines-'+k,k)
 html+='</main></details>'
html+='<h2>矿车和要塞出口</h2><main>'
for k in ('7-01140','1-03630'):
 html+=pic('v117-r4-extra-dev',k,'修复前 '+k)+pic(tag+'-pkg',k,'修复后 '+k)
html+='</main>'
html+='<h2>特殊状态和端点补查</h2><p>左侧为开发预览，右侧为独立候选。第一、五关出口，第七关特殊高度和第八关动态位置单列。</p><main>'
for k in ['1-03630','1-03660','3-01470','3-03270','5-06300','5-06330','7-01110','7-01140','7-01170','8-01380']:
 for mode in ['','-original']:
  for folder in [tag+'-dev',tag+'-pkg']:
   if (base/folder/(k+mode+'.jpg')).exists():html+=pic(folder,k+mode,k+mode)
html+='</main>'
html+='<h2>逐关抽样 · 左开发右候选</h2>'
a=load(tag+'-dev')
for i in range(1,9):
 html+=f'<details><summary>第 {i} 关</summary><main>'
 for k in a:
  if k.startswith(str(i)+'-'):
   for side in ('dev','pkg'):html+=pic(tag+'-'+side,k,k+' '+side)
   if (base/(tag+'-dev')/(k+'-original.jpg')).exists():
    for side in ('dev','pkg'):html+=pic(tag+'-'+side,k+'-original',k+' 原比例')
 html+='</main></details>'
(out/'index.html').write_text(html,encoding='utf8')
(out/'metrics.json').write_text(json.dumps(report,indent=2))
