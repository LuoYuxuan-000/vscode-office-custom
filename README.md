# Office Viewer Custom (vscode-office-custom)

基于 [cweijan/vscode-office](https://github.com/cweijan/vscode-office) 的自定义增强版本，针对 Markdown 编辑体验做了多项改进。

## 新增功能

| 功能 | 说明 |
|------|------|
| 图片拖拽缩放 | 点击图片出现控制框，拖拽角/边调整大小，宽度自动写入 markdown 持久化 |
| Cmd/Ctrl+M 行内公式 | 选中文本按 Cmd+M，自动包裹为 `$...$` 并渲染为 KaTeX 公式 |
| --- 分割线 | 输入 `---`/`***`/`___` 后按 Enter，自动转为水平分割线 |
| 图片自动清理 | 从 markdown 中删除图片引用后，对应的本地图片文件自动删除 |
| 禁止文字缩放 | Ctrl+滚轮不再改变编辑器文字大小，始终与 VSCode 保持一致 |
| 底部留白 | 编辑器底部增加 60vh 空白区域，方便在文档末尾继续编辑 |
| 粘贴图片加速 | 绕过 webview 消息通道，后端直接从系统剪贴板读取图片 |

## 安装方法

### 方法一：从源码编译安装（推荐）

1. 克隆仓库：

```bash
git clone https://github.com/LuoYuxuan-000/vscode-office-custom.git
cd vscode-office-custom
```

2. 安装依赖并编译：

```bash
npm install --legacy-peer-deps
node build.ts --mode=production
```

3. 将文件复制到 VSCode 插件目录（替换已安装的 Office Viewer 插件）：

```bash
# macOS
EXT=~/.vscode/extensions/cweijan.vscode-office-3.5.4
cp out/extension.js "$EXT/out/extension.js"
cp resource/vditor/index.js "$EXT/resource/vditor/index.js"
cp resource/vditor/index.css "$EXT/resource/vditor/index.css"
cp resource/vditor/util.js "$EXT/resource/vditor/util.js"
```

4. 重启 VSCode（Cmd+Shift+P → Reload Window）

### 方法二：直接替换文件（无需编译）

如果你不需要修改 TypeScript 后端代码，可以只替换前端文件：

```bash
EXT=~/.vscode/extensions/cweijan.vscode-office-3.5.4
cp resource/vditor/index.js "$EXT/resource/vditor/index.js"
cp resource/vditor/index.css "$EXT/resource/vditor/index.css"
cp resource/vditor/util.js "$EXT/resource/vditor/util.js"
```

> 注意：方法二不包含"图片自动清理"和"粘贴图片加速"功能，这两个功能需要编译后端代码。

### 前置条件

- 已安装 [Office Viewer](https://marketplace.visualstudio.com/items?itemName=cweijan.vscode-office) 插件（v3.5.4）
- Node.js >= 16（仅方法一需要）

## 使用说明

- **缩放图片**：在 Markdown 编辑器中点击图片，出现蓝色控制框，拖拽角等比缩放，拖拽左右边自由调宽
- **插入公式**：选中文本后按 `Cmd+M`（macOS）或 `Ctrl+M`（Windows/Linux）
- **插入分割线**：输入 `---` 后按 Enter
- **KaTeX 公式**：行内公式 `$E=mc^2$`，块级公式用 `$$...$$`

## 致谢

- 原项目：[cweijan/vscode-office](https://github.com/cweijan/vscode-office)
- Markdown 编辑器：[Vditor](https://github.com/Vanessa219/vditor)
- 公式渲染：[KaTeX](https://katex.org/)
