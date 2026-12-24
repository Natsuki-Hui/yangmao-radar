# 羊毛雷达 · 福利站

静态单页站：羊毛福利（免费游戏 / 软件限免 / AI 会员试用 / 购物优惠 / 开发者福利）+ Token 福利（大模型官方免费层级 / 新人额度）。无构建步骤，相对路径，GitHub Pages 直接可用。

## 文件
- `index.html` 页面结构
- `styles.css` 深色玻璃 + 绿色强调样式
- `app.js` 筛选 / 搜索 / 收藏 / 已领取登记与到期提醒（localStorage）/ 倒计时
- `data.js` 福利条目数据（更新福利只改这里）

## 本地预览
直接双击 `index.html` 即可；或在目录里跑 `python -m http.server 8000` 后打开 http://localhost:8000

## 部署到 GitHub Pages
1. 在 GitHub 新建仓库（如 `yangmao-radar`，Public）。
2. 把本目录 4 个文件（index.html / styles.css / app.js / data.js，可含 README.md）上传到仓库根目录：
   - 网页端：仓库页 → Add file → Upload files → 拖入文件 → Commit。
   - 或命令行：`git init && git add . && git commit -m "init" && git branch -M main && git remote add origin https://github.com/<你的用户名>/<仓库名>.git && git push -u origin main`
3. 仓库 → Settings → Pages → Source 选 **Deploy from a branch**，Branch 选 `main` / `(root)` → Save。
4. 等 1–2 分钟，访问 `https://<你的用户名>.github.io/<仓库名>/`。

## 更新数据
编辑 `data.js`：每条含 name / category / benefit / condition / deadline（ISO 时间或 null）/ url（官方入口）/ verified（核实日期）。改完提交推送，Pages 自动更新。条目过期就删掉或更新截止时间；数字拿不准就写「以官方为准」，别编。

## 说明
- 只收录公开官方信息，不收录邀请码互助、刷量、绕规则内容。
- 收藏与领取登记存在访客浏览器 localStorage，不上传服务器。
