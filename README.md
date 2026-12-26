# 羊毛雷达 · 福利站

## 👉 在线访问：https://natsuki-hui.github.io/yangmao-radar/

免费游戏、软件限免、AI 会员试用、购物优惠 + 大模型 Token 免费额度，423 条每日核实更新，过期自动下架。

- **羊毛福利**：Epic/Steam/GOG 限免、软件限免、AI 试用、购物优惠、开发者福利
- **Token 福利**：大模型官方免费层级、新人额度、公益站、数据换算力（高风险标注）
- 支持分类筛选、搜索、收藏、已领取登记与到期提醒、截止倒计时，手机端适配

> 只收官方可核实的福利，领取前以官方页面为准。

## 文件

- `index.html` 页面结构
- `styles.css` 样式（深色 + 绿色强调，含手机端适配）
- `app.js` 筛选 / 搜索 / 收藏 / 已领取登记与到期提醒（localStorage）/ 倒计时
- `data.js` 福利条目数据（更新福利只改这里）

## 本地预览

直接双击 `index.html` 即可；或在目录里跑 `python -m http.server 8000` 后打开 http://localhost:8000

## 部署到 GitHub Pages

1. 在 GitHub 新建仓库（Public）。
2. 把本目录文件上传到仓库根目录：仓库页 → Add file → Upload files → Commit。
3. 仓库 → Settings → Pages → Source 选 **Deploy from a branch**，Branch 选 `main` / `(root)` → Save。
4. 等 1–2 分钟，访问 `https://<你的用户名>.github.io/<仓库名>/`。

## 更新数据

编辑 `data.js`：每条含 name / category / benefit / condition / deadline（ISO 时间或 null）/ url（官方入口）/ verified（核实日期）。改完提交推送，Pages 自动更新。条目过期就删掉或更新截止时间；数字拿不准就写「以官方为准」，别编。

## 说明

- 只收录公开官方信息，不收录邀请码互助、刷量、绕规则内容。
- 公益站与数据换算力条目均标注第三方/高风险，勿传敏感数据、勿大额充值。
- 收藏与领取登记存在访客浏览器 localStorage，不上传服务器。
