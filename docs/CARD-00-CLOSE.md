# 第0卡：源码收尾核验
状态：已安装
更新：2026-12-03

设计：复核已提交候选源码、固定入口和package.json全部检查。保留候选隔离；不把接口与原窗口检查当宽屏实战验收。

交接：原现场候选已由656de41与d209876等提交保存。check:world、check:projectiles、check:enemy、check:live、check:enemy-world通过；敌人原生对照八关无差异，玩家子弹原窗口八关无差异，五武器300组3600步通过。开发服务器只读检查通过，修正其报告入口为preview.html。实际固定入口加载并完成第2/3/4关等24组模式切换（tools/check-projection-sides.cjs）。未宣称宽屏路线、完整双人流程、真机或用户美术验收。未跟踪历史verification保留本地。
