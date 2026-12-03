"""16:9 edition from the original gameplay and the selected female audio mix."""
from pathlib import Path
import json, subprocess, shutil, hashlib
from PIL import Image, ImageDraw, ImageFont
import imageio_ffmpeg

ROOT = Path(__file__).resolve().parents[1]
V = ROOT / 'video/day01'
WORK = V / 'landscape'
WORK.mkdir(exist_ok=True)
D = ROOT / 'dist/video-day01-landscape'
D.mkdir(exist_ok=True)
FF = imageio_ffmpeg.get_ffmpeg_exe()
FEMALE = ROOT / 'dist/video-day01-female-v2/day01-AI重制魂斗罗-温柔女声版.mp4'
SOURCE = V / 'source/stage1-hd-silent.mp4'

im = Image.new('RGBA', (1920, 1080), (0, 0, 0, 0))
draw = ImageDraw.Draw(im)
regular = 'C:/Windows/Fonts/msyh.ttc'
bold = 'C:/Windows/Fonts/msyhbd.ttc'

def text(x, y, value, size, color='#eee8dc', strong=False):
    draw.text((x, y), value, font=ImageFont.truetype(bold if strong else regular, size), fill=color, spacing=18)

draw.rectangle((0, 0, 440, 1080), fill=(3, 10, 16, 75))
draw.rectangle((1480, 0, 1920, 1080), fill=(3, 10, 16, 75))
draw.rectangle((0, 0, 1920, 52), fill=(3, 10, 16, 140))
draw.rectangle((0, 1016, 1920, 1080), fill=(3, 10, 16, 230))
draw.rounded_rectangle((442, 50, 1478, 1022), radius=5, outline=(144, 172, 172, 140), width=2)
draw.rounded_rectangle((56, 166, 385, 208), radius=21, fill='#ab5934')
text(73, 172, 'AI 爱好者的重制记录', 25, strong=True)
text(58, 245, '用 AI 重画\n童年游戏', 54, strong=True)
draw.rectangle((60, 440, 120, 445), fill='#d9a66c')
text(60, 480, '魂斗罗', 46, '#e7c49a', True)
text(62, 550, '一天一关', 30, '#bec7c6')
text(62, 920, '画面与适配仍在测试', 23, '#9aacaf')
text(1534, 522, 'DAY 01 / 08', 30, '#d9a66c', True)
text(1530, 582, '第一关\n丛林', 60, strong=True)
text(1534, 785, 'PC 高清开发版实录\n非官方爱好者项目\nAI 合成女声', 24, '#b6c4c6')
im.save(WORK / 'overlay.png')

ass = (V / 'serena-v2/captions.ass').read_text(encoding='utf-8')
ass = ass.replace('PlayResX: 1080', 'PlayResX: 1920').replace('PlayResY: 1920', 'PlayResY: 1080')
ass = ass.replace('Microsoft YaHei,40,', 'Microsoft YaHei,34,').replace('Microsoft YaHei,49,', 'Microsoft YaHei,29,')
ass = ass.replace('\\pos(540,1630)', '\\pos(960,1047)').replace('\\pos(540,385)', '\\pos(1700,955)')
(WORK / 'captions.ass').write_text(ass, encoding='utf-8')
ass_path = str(WORK / 'captions.ass').replace('\\', '/').replace(':', '\\:')
filters = (
    '[0:v]trim=duration=85.1,setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop_duration=7,split=2[sharp][back];'
    '[back]scale=480:450,crop=480:270,boxblur=14:2,scale=1920:1080,eq=brightness=-0.20:saturation=0.55[bg];'
    '[bg][sharp]overlay=448:56[game];'
    f"[game][1:v]overlay=0:0,ass='{ass_path}',format=yuv420p[v]"
)

def run(args, name):
    with (WORK / name).open('w', encoding='utf-8') as log:
        subprocess.run([FF, '-y'] + args, stdout=log, stderr=log, check=True)

inputs = ['-i', str(SOURCE), '-loop', '1', '-i', str(WORK / 'overlay.png'), '-i', str(FEMALE)]
run(inputs + ['-filter_complex', filters, '-map', '[v]', '-an', '-ss', '31', '-frames:v', '1', str(WORK / 'layout-preview.jpg')], 'preview.log')
print('LAYOUT PREVIEW READY', flush=True)
if '--preview-only' in __import__('sys').argv:
    raise SystemExit(0)
output = D / 'day01-AI重制魂斗罗-横版女声.mp4'
run(inputs + ['-filter_complex', filters, '-map', '[v]', '-map', '2:a:0', '-t', '92', '-r', '30', '-c:v', 'libx264', '-preset', 'fast', '-crf', '20', '-threads', '3', '-c:a', 'copy', '-movflags', '+faststart', str(output)], 'compose.log')
shutil.copyfile(ROOT / 'dist/video-day01-female-v2/day01-女声版字幕.srt', D / 'day01-横版字幕.srt')
(D / '横版说明.txt').write_text('第一关横版女声视频\n\n1920×1080，16:9，30fps，92 秒。中央以原比例保留完整游戏画面，两侧为背景与系列信息，字幕移至底部。直接复制上一版的女声和游戏混音，未重新配音。旁白仍为 AI 合成：Qwen Serena 开场与第一段，ZipVoice 参考我们生成的 Serena 试听续配其余段落，没有真人声音输入。\n\n画面为 PC 高清开发版实际运行和原版输入回放，不是手机录像；85.1 秒后定格真实关底画面作结束卡。未对外发布，也没有安排自动发布。安卓荣耀 WIN 启动问题仍未真机确认解决。\n\n不可变原则：游戏内容、难度、规则、关卡顺序、敌人数量与 AI、生命、伤害、武器、弹道、命中、碰撞、卷屏、触发时机不改。仅界面、人物、地图、敌人、BOSS、视觉特效高清化。主角、敌人和 BOSS 的姿态、朝向、帧序、帧时长、移动和跳跃轨迹、翻滚、射击、受击时机与原版相同。地图障碍点、跳跃点、平台、悬崖、河岸、桥梁轮廓、埋伏点与出现条件、机关及破坏时机不改。地图按原图统一重绘；风、水、反光不能改变玩法、遮挡危险点或伪造可走区域。第七关活动叉子依原版状态驱动。\n\n唯一授权玩法例外为 99 条初始总生命测试版：仅新战役和练习开局赋予，死亡、过关、存读档仍由原版处理，不每帧或每关补满；本视频原实录沿用原版生命条件。旧包、旧视频与存档保留；未覆盖状态不得称已验收，技术检查不等于用户认可画面或声音。本次仅制作视频，不修改游戏。所有交接继续保留以上原则。\n', encoding='utf-8')
summary = {'file': str(output), 'resolution': [1920, 1080], 'fps': 30, 'duration': 92,
    'gameplay_rect': [448, 56, 1024, 960], 'gameplay_original_aspect': True,
    'audio_stream_copied_from': str(FEMALE), 'narration': 'selected gentle female AI voice',
    'footage': 'PC actual renderer with native controller replay; authentic boss-frame freeze from 85.1s',
    'source_sha256': hashlib.sha256(SOURCE.read_bytes()).hexdigest()}
(WORK / 'delivery.json').write_text(json.dumps(summary, ensure_ascii=False, indent=2), encoding='utf-8')
print(json.dumps(summary, ensure_ascii=True), flush=True)
