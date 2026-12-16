"""Independent PC widescreen candidate; retain v100 and all old archives."""
from pathlib import Path
import shutil,json
R=Path(__file__).resolve().parents[1];old=R/'dist/ContraHD-PC-v100-NewArt-Test';P=R/'dist/ContraHD-PC-v101-Widescreen-Test'
shutil.copytree(old,P,dirs_exist_ok=True);shell=P/'resources/app';game=shell/'game'
for file in (R/'pc-app').iterdir():
 if file.is_file() and file.suffix in ['.js','.css']:shutil.copy2(file,game/'pc-app'/file.name)
html=(R/'pc-app/preview.html').read_text(encoding='utf8').replace('<script src="boot-v063.js">','<script>window.CONTRA_NEW_ART_TRIAL_DEFAULT=true;window.CONTRA_WIDE_LAYOUT_DEFAULT=true;</script><script src="boot-v063.js">')
html=html.replace('v0.93 · 宽屏开发测试版','v101 · 16:9 / 16:10宽屏测试版')
for name in ['index.html','preview.html']:(game/'pc-app'/name).write_text(html,encoding='utf8')
main=(old/'resources/app/main.cjs').read_text(encoding='utf8').replace('ContraHD-NewArt-PC-v100','ContraHD-PC-v101-Wide').replace('v100 新美术测试','v101 宽屏测试')
main=main.replace('width:1360,height:940,minWidth:900,minHeight:650','useContentSize:true,width:1280,height:720,minWidth:800,minHeight:500')
main=main.replace('const diagnostic=',"const wideSmoke=process.argv.find(a=>a.startsWith('--wide-smoke-dir='));if(wideSmoke)app.setPath('userData',path.resolve(wideSmoke.slice(17),'profile'));const diagnostic=",1)
main=main.replace('show:!diagnostic&&!artSmoke&&!campaignCheck,','show:!diagnostic&&!artSmoke&&!campaignCheck&&!wideSmoke,').replace('if(!diagnostic&&!artSmoke&&!campaignCheck)win.maximize();','if(!diagnostic&&!artSmoke&&!campaignCheck&&!wideSmoke)win.maximize();')
main=main.replace(' if(campaignCheck){'," if(wideSmoke){await require('./widescreen-smoke.cjs')({app,win,folder:path.resolve(wideSmoke.slice(17))});return;}\n if(campaignCheck){",1)
(shell/'main.cjs').write_text(main,encoding='utf8');shutil.copy2(R/'tools/pc-widescreen-smoke.cjs',shell/'widescreen-smoke.cjs')
package=json.loads((shell/'package.json').read_text(encoding='utf8'));package['version']='0.101.0-wide-test';(shell/'package.json').write_text(json.dumps(package,indent=2),encoding='utf8')
(P/'先读我.txt').write_text('魂斗罗HD v101 PC宽屏测试版\n运行ContraHD.exe。自动适配16:9或16:10，设置→宽屏比例可手动锁定。F11全屏，Esc暂停。人物与地形等比显示，横向关扩展场景视野；第2/4关基地与第3关瀑布主体保持原比例、侧边装饰。\n新版美术默认开，沿用v100素材及能源Boss四姿态。独立存档，不覆盖v100及旧包。手机暂停。当前仅通过显示适配/局部渲染检查，普通入口和宽屏连续八关实战仍未验收。\n',encoding='utf8')
report=dict(status='候选',entry=str(P/'ContraHD.exe'),independentUserData='ContraHD-PC-v101-Wide',aspects=['auto','16:9','16:10'],defaultDisplay='wide',newArtDefault=True,projectionSidesDefault=True,androidBuilt=False)
(R/'docs/PC_WIDE_V101.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8');print(json.dumps(report,ensure_ascii=False))
