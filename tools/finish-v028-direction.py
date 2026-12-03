from pathlib import Path
from PIL import Image
import json, shutil, hashlib, html, zipfile

R=Path(__file__).resolve().parents[1]
D=R/'art/v028-stage-identity'
M=D/'production-manifest.json'
manifest=json.loads(M.read_text(encoding='utf-8'))
results=json.loads((D/'generation-results.json').read_text(encoding='utf-8'))
notes={
 1:'已观察到棕榈、绿叶、橄榄色河岸、小型浅色远山；无大型峡谷。下方河岸是远景描绘，不能替代原版水域与地形；接入时只进入背景遮罩。',
 2:'已观察到石框、蓝地板、灰钢墙和中央消失点。走廊比原版房间更长，须按原房间透视重新配准；不能用整张直接覆盖六种房间/屏障/关底状态。',
 3:'已观察到纵向蓝色瀑布、湿岩、苔藓和水雾；未画入敌人、炮台或BOSS。岩块形状不等于原版跳跃点，只可作背景/材质方向参考，前景仍按原始完整地图。',
 4:'已观察到红地板、蓝管线外框、灰钢壁、绿色门洞配色，与第一基地有区别。画出的门框和走廊不能代替原版门与屏障状态；须按原版房间透视重新配准。',
 5:'已观察到暗冷天空、成组细雪松、低矮冰岩；无雪山、月亮、极光或建筑。下方雪面不能当新可走地形；背景遮罩保留原始冰岩边界与99命规则。',
 6:'首稿错误地复制四排折叠地图，已拒绝。修正稿为单一连续蓝色直角管线/黑色检修墙，无平台、阶梯、BOSS、火焰；与机库区别明确。',
 7:'已观察到橙框、橙色管路、深绿墙板与银白机械外壳；无叉尖、侧刺或敌人。机械外壳仅为远墙装饰，须经滚动核对，不能与原版活动轴/碰撞部件混淆。',
 8:'已观察到紫色纤维膜、褐色组织褶皱、少量粉红接缝；无头、卵、BOSS、工业建筑或假平台。纹理方向和缩放仍须通过游戏内滚动核对。'
}
cards=[]
for s,r in zip(manifest['stages'],results):
    assert s['stage']==r['stage']
    src=Path(r['source'])
    with Image.open(src) as im:
        im.verify()
    with Image.open(src) as im:
        size=list(im.size);mode=im.mode
    assert size==([1024,1536] if s['stage']==3 else [1536,1024]),(s['stage'],size)
    dest=D/f"stage-{s['stage']}-background.png"
    shutil.copy2(src,dest)
    digest=hashlib.sha256(src.read_bytes()).hexdigest()
    assert digest==hashlib.sha256(dest.read_bytes()).hexdigest()
    s.update(source=str(src),asset=dest.name,dimensions=size,mode=mode,sha256=digest,originalBytesPreserved=True,prompt=r['prompt'],reference=r['reference'],state='direction-candidate-visually-reviewed',review=notes[s['stage']],runtimeIntegrated=False)
    (D/f"stage-{s['stage']}-prompt.txt").write_text(r['prompt'],encoding='utf-8')
    if 'rejected' in r:
        bad=Path(r['rejected']['source'])
        bad_dest=R/'verification-v028/stage-6-rejected-folded.png'
        shutil.copy2(bad,bad_dest)
        s['rejectedAttempts']=[dict(r['rejected'],preserved=str(bad_dest),sha256=hashlib.sha256(bad.read_bytes()).hexdigest())]
    ref=Path(s['reference'])
    ref_uri='../'+ref.relative_to(R/'art').as_posix()
    cards.append(f'<article id="stage-{s["stage"]}"><h2>第{s["stage"]}关 · {html.escape(s["name"])}</h2><div class="pair"><figure><img src="{ref_uri}" alt="原版参考"><figcaption>原版参考 · 布局与状态以原版为准</figcaption></figure><figure><a href="{dest.name}"><img src="{dest.name}" alt="背景方向画稿"></a><figcaption>新背景方向稿 · {size[0]} × {size[1]} · 点击查看原件</figcaption></figure></div><p>{html.escape(notes[s["stage"]])}</p></article>')
manifest.update(integrated=False,reviewScope='Eight individual stage identity candidates visually inspected; not geometry-registered full maps, not a new playable release.',actualDimensionsVerified=True,allOriginalBytesPreserved=True,installedPackagesChanged=False)
M.write_text(json.dumps(manifest,ensure_ascii=False,indent=2),encoding='utf-8')
page='''<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>魂斗罗高清化 · 八关特色背景稿</title><style>body{margin:0;background:#121719;color:#e7eee9;font:16px/1.7 system-ui,sans-serif}main{max-width:1400px;margin:auto;padding:28px}h1{font-size:28px}h2{font-size:22px}p{color:#bac8c0}nav{display:flex;flex-wrap:wrap;gap:14px}a{color:#a4e3c1}article{margin:34px 0;padding-top:16px;border-top:1px solid #39433e}.pair{display:grid;grid-template-columns:1fr 1fr;gap:20px}figure{margin:0;background:#070b0a;padding:10px}img{width:100%;max-height:610px;object-fit:contain;display:block}figcaption{padding:8px 0;color:#b4c2ba}aside{border-left:3px solid #77ad90;padding:8px 18px;background:#1c2520}@media(max-width:700px){.pair{grid-template-columns:1fr}main{padding:16px}}</style><main><h1>按原版八关特色分别出图</h1><p>原关卡特色优先，高清细节和纵深服务原版。每关独立生图，不共用泛化工业大厅。</p><aside>本页是背景方向稿与原版参考对照，不是新游戏版本。原版可走地形、房间透视、机关和敌人状态仍需逐项配准；不将画稿里的装饰边缘当成新路线。当前安装包未替换。</aside><nav>'''+''.join(f'<a href="#stage-{s["stage"]}">{s["stage"]} {html.escape(s["name"])}</a>' for s in manifest['stages'])+'</nav>'+''.join(cards)+'</main></html>'
(D/'index.html').write_text(page,encoding='utf-8')
rules=(R/'AGENTS.md').read_text(encoding='utf-8').split('不可变原则：')[-1].strip()
summary='\n\nv028 本轮结果：已分别生成八关背景方向稿并与原图逐张目视核对，7 张 1536×1024、瀑布稿 1024×1536，PNG 原件逐字节保存。六关错误的折叠首稿已拒绝并保留证据。画稿、提示词、尺寸、SHA256、原件路径、可观察缺陷与配准限制见 art/v028-stage-identity/production-manifest.json；对照页为该目录 index.html。本轮未改游戏运行代码或安装包，不能称为八关地图接入/通关/美术验收完成；2/4 基地透视与屏障状态、3 关前景跳跃边界仍须原版配准，横向背景还需滚动与活动机关对照。\n'
for name in ['AGENTS.md','HANDOFF.md']:
    p=R/name
    t=p.read_text(encoding='utf-8')
    if 'v028 本轮结果：' not in t:p.write_text(t+summary,encoding='utf-8')
(D/'HANDOFF.md').write_text('# v028 八关背景方向稿交接\n\n用户要求根据每关特色生图，不为了次世代而改变原版风格。\n'+summary+'\n不可变原则：'+rules+'\n',encoding='utf-8')
z=R/'dist/ContraHD-v028-Stage-Background-Drafts.zip'
with zipfile.ZipFile(z,'w',zipfile.ZIP_DEFLATED) as archive:
    for f in D.iterdir():
        if f.is_file():archive.write(f,'v028-stage-identity/'+f.name)
    for ref in {Path(s['reference']) for s in manifest['stages']}:
        archive.write(ref,ref.relative_to(R/'art').as_posix())
with zipfile.ZipFile(z) as archive:assert archive.testzip() is None
report={'stages':len(manifest['stages']),'allDimensionsVerified':True,'allOriginalBytesPreserved':True,'visuallyInspected':True,'runtimeIntegrated':False,'packageChanged':False,'archive':str(z),'bytes':z.stat().st_size,'sha256':hashlib.sha256(z.read_bytes()).hexdigest()}
(R/'verification-v028/direction-check.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps(report,ensure_ascii=False,indent=2))
