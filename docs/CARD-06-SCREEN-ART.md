# 第6关整屏美术交接
状态：候选。更新：2026-12-05。

16个整屏分段、首轮29张候选均保留本地；3次缺图请求重试仍连接失败，各段至少有一张候选，未作第三次重试。
按真实尺寸统计全部新增图密度≥4.5。候选world-space归一化羽化后4320×4320，无未覆盖像素，原图与生成原件保留。
15条相邻接缝的重叠区中位颜色/亮度差均在当前诊断阈值内；14条主水平线相关通过，row2-screen3→row3-screen0仍检出1.5原生像素偏移。
一次顶带校正未改善该相关结果，已撤回，原始候选选择保留。此统计不能代表所有平台/梯子/墙线通过。
薄平台下缘/蓝色立柱附近轮廓仍待逐项复核。固定地堡源图块范围已经提取；动态火焰、敌人、子弹、Boss继续独立原生驱动。
6张同帧截图、人物站边/完整性、固定物完好与破坏状态检查未完成。草稿未接入运行，默认画面不变。

草稿：art/structure-redraw/stage-6/screens/stage-6-draft.webp。
对比：verification-current/structure-redraw/stage-6/screens/row0～3-contact-sheet.jpg。
接缝：同目录seams.json；选择与哈希：art/structure-redraw/stage-6/screens/selection.json、stage-6-draft.json。
原始提示词、模型输出位置：每段provenance。图片只保留本地，代码/清单已提交。
继续第2/4关背景；原生门墙对象保持独立素材，既有外观保留，不画入新背景。
