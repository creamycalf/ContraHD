# 当前入口实际依赖
状态：已安装

npm run dev → tools/serve-dev.cjs → pc-app/preview.html。以下按HTML顺序提取。

- `pc-app/style.css`
- `pc-app/modern-v048.css`
- `pc-app/campaign-v059.css`
- `pc-app/controls-v073.css`
- `pc-app/../art/v077-app-icon/icon-1024.png`
- `pc-app/viewport-v077.css`
- `pc-app/wide-play-v081.css`
- `pc-app/boot-v063.js`
- `pc-app/runtime-assets.js`
- `pc-app/runtime-fast-v046.js`
- `pc-app/fast-assets-v047.js`
- `pc-app/startup-ui-v025.js`
- `pc-app/../playtest/vendor/jsnes.js`
- `pc-app/../playtest/jp-core.js`
- `pc-app/materials-v010.js`
- `pc-app/campaign-materials-v011.js`
- `pc-app/stage1-materials-v013.js`
- `pc-app/stage1-surface-v016.js`
- `pc-app/campaign-whole-v020.js`
- `pc-app/depth-preview-v037.js`
- `pc-app/unified-preview-v038.js`
- `pc-app/scene-materials-v040.js`
- `pc-app/atmosphere-v041.js`
- `pc-app/waterfall-v042.js`
- `pc-app/audio.js`
- `pc-app/world.js`
- `pc-app/native-actors.js`
- `pc-app/campaign-actors-v011.js`
- `pc-app/combat-actors-v012.js`
- `pc-app/stage1-actors-v013.js`
- `pc-app/campaign-actors-v018.js`
- `pc-app/campaign-actors-v020.js`
- `pc-app/particles.js`
- `pc-app/environment-v025.js`
- `pc-app/campaign-atmosphere-v043.js`
- `pc-app/surface-detail-v044.js`
- `pc-app/stage1-presentation-v014.js`
- `pc-app/campaign-presentation-v018.js`
- `pc-app/campaign-presentation-v020.js`
- `pc-app/combat-soft-v038.js`
- `pc-app/combat-shapes-v039.js`
- `pc-app/corrections-v045.js`
- `pc-app/refinements-v046.js`
- `pc-app/scene-fixes-v061.js`
- `pc-app/scene-integration-v062.js`
- `pc-app/loading-v047.js`
- `pc-app/performance-v048.js`
- `pc-app/ending-v077.js`
- `pc-app/repairs-v065.js`
- `pc-app/states-v072.js`
- `pc-app/mechanical-v071.js`
- `pc-app/music-v060.js`
- `pc-app/boot-phases-v059.js`
- `pc-app/controls-core-v073.js`
- `pc-app/visual-v075.js`
- `pc-app/snow-scene-v080.js`
- `pc-app/unified-shader-v083.js`
- `pc-app/whole-snow-v084.js`
- `pc-app/whole-snow-v086.js`
- `pc-app/world-space-v088.js`
- `pc-app/world-renderer-v088.js`
- `pc-app/game-modern-v088.js`
- `pc-app/flow-v058.js`
- `pc-app/campaign-v073-test99.js`
- `pc-app/controls-ui-v073.js`
- `pc-app/interface-v077.js`
- `pc-app/projection-sides.js`
- `pc-app/unified-wide-v088.js`
- `pc-app/live-projectiles-v092.js`
- `pc-app/live-world-v092.js`
- `pc-app/live-enemies-v093.js`
- `pc-app/live-world-v093.js`
- `pc-app/projectile-range.js`（默认关闭候选开关）

v094～v096模块与预览尚未接入默认入口，属于候选。

- `pc-app/snow-mask.js`：雪地遮罩候选；固定入口加载，设置默认关闭，按需读取本地素材。

- `pc-app/rock-material.js`：第3关ROM遮罩材质候选，默认关闭。

- `pc-app/actor-density.js`：按原生姿态键的裁片候选，默认关闭。
