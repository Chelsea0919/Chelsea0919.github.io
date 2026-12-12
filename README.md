# 田野手账 · Field Notes

## 在 VS Code 中运行
1. 解压 ZIP，在 VS Code 中选择 File → Open Folder（打开文件夹），选择 Field-Notes-VSCode。
2. 安装 Live Server 扩展（ritwickdey.LiveServer）。
3. 右键根目录的 index.html，选择 Open with Live Server。

无需 npm install，无需构建工具。也可在此目录运行 `python3 -m http.server 8000`，再访问 `http://localhost:8000/`。

## 文件说明
- `index.html`：页面结构、文字、按钮及项目内容。
- `styles.css`：原网页 CSS，包括布局、翻页视觉、响应式样式等。
- `main.js`：原网页 JavaScript 交互；仅调整了独立 HTML 导出的资源内联处理。
- `assets/embedded-assets.js`：原有 22 张内嵌 JPEG 图片、背景音乐、简历、手势 Worker 与默认编辑状态。资源以原有编码保留。
- `standalone/Field-Notes.html`：原始单文件备份，未经改动，可直接用浏览器打开或在 VS Code 编辑。

## 注意事项
- 本工程来自目前可取得的 Field-Notes.html（2026-12-12 保存的版本），未能与在线站点逐项比对。
- 原有 Google Fonts、手势识别 CDN 和外部项目链接可能需要网络。摄像头手势功能需要浏览器授权，并建议使用 localhost 或 HTTPS。
- 浏览器本地保存的编辑状态不会随源文件自动迁移；原文件内嵌默认状态已保留。
- 编辑器导出独立 HTML 时，请通过 Live Server 或其他本地 HTTP 服务运行工程。
- 原始单文件中所有 35 处作品图片引用均有对应的 22 张内嵌图片素材。
- 已检查 JavaScript 语法与 ZIP 文件完整性，未对浏览器的全部交互功能进行实机测试。
