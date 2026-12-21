# dsh-session-files

[中文](#中文) · [English](#english)

## 中文

在 DSH 会话面板的 **环境** 栏增加一个 **文件** 入口。**每个会话只统计并展示这个会话自己明确交付的文件**，不同会话之间不汇总、不混在一起。

- 只列当前 `sessionId` 通过内置 `present` 明确交付的文件，不猜工具参数、不扫描无关目录、不混入其他会话。
- 折叠时显示本会话的文件数量。点击后打开本会话的 **浮动文件窗口**：文件名、交付说明和扩展名保持单行，内容可 **左右滑动** 查看完整长名字与说明，鼠标悬停也显示完整说明和路径。
- **拖拽拉伸窗口**：窗口左边缘有竖向拖拽把手，左右拖动即可从 280px 拉伸到最多 1000px（且不超过视口宽度减 24px）。双击左边缘恢复默认 360px；聚焦把手后可用左右方向键每次调 24px，Home 恢复默认，End 拉到最大宽度。
- 窗口宽度记在浏览器本地 `dsh-session-files:width`；再次打开继续使用。拖动时使用窗口级指针跟踪，即使鼠标移出把手或左边缘也不会中断。窗口跟随视口缩小；点击当前会话的「文件」行、窗口右上角关闭按钮或按 Esc 可收起窗口。文件打开后窗口自动收起，焦点返回环境行。
- **跟踪搬家后的文件**：明确交付的工作区外文件也会列出（例如 Obsidian 库里的文档）。如果记录时的旧路径已不存在，会在原记录目录（若该目录也已不存在，则从其最近的仍存在上级目录开始）做有界、同名查找，找到后改用新路径展示与打开。这修复了 Obsidian 目录整理后旧 `present` 路径失效、会话显示 0 的问题。
- 单击文件（或键盘 Enter）调用官方 `sidebarRight.openResource`，直接在右侧原生预览打开：HTML 直接渲染，Markdown、Word、PDF、图片等交给 DSH 已有的预览器。
- 首次打开从本会话的历史 `deliverables/presented` 事件回填，之后随实时事件更新，每 5 秒刷新文件存在状态与数量。
- 真正已删除且找不到同名文件的路径不显示。读取失败有独立错误状态和重试；清单支持加载/空/错误态、`aria-expanded`、`aria-describedby`、窗口关闭按钮与键盘操作。

### 安装

GitHub Release 提供预构建 `.tgz`；没有构建步骤、运行时依赖或配置项，也不需要 npm：

```sh
dsh plugin --profile web add https://github.com/lg320531124/dsh-session-files/releases/download/v0.2.4/dsh-session-files-0.2.4.tgz
```

也可以直接从源码安装：

```sh
dsh plugin --profile web add github:lg320531124/dsh-session-files
```

已在 DSH `0.3.0-rc.2`（Node v26.14.0，web profile）上安装和验证。安装后打开任意聊天会话，在右侧 **环境 → 项目目录** 下方看到该会话的 **文件 N**；点击打开可滑动、可拉伸的文件窗口。

### 边界

- 只认显式 `present` 的交付。脚本生成但没有 `present` 的临时文件不会出现。
- 浮动窗口宽度只作用于文件清单，不修改 DSH 其它面板或全局窗口缩放。运行时只新增一个浏览器本地宽度偏好 `dsh-session-files:width`；旧版的 `dsh-session-files:zoom` 按键会在启动时清除。
- 搬家查找只匹配**完全相同的文件名**，范围限在原记录位置附近（深度最多 6 层、最多检查 400 个目录，并忽略隐藏目录与 `node_modules`）。同名文件有多个候选时，优先原目录层级更近者，其次最近修改者。结果缓存 60 秒后重新核对；文件重命名则无法匹配。
- Host 半边只提供一个单会话的 JSON 元数据列表接口：仅 GET、仅回环地址、返回 `nosniff`；不接收调用方传入的文件路径，不扫描无关目录，不读取文件内容，也不提供文件下载。文件打开仍由 DSH 官方右侧预览处理。
- 不新增模型调用。卸载插件（`dsh plugin --profile web remove dsh-session-files`）后入口和接口消失。

### 开发

零依赖，无需安装或构建；Client 是手写的 `window.__ModuleLoader__.load` 工厂，不依赖 React 之外的框架。

```sh
npm test
node --check index.js
node --check client.js
```

MIT License.

## English

Adds a **Files** row to the Session panel's **Environment** section. **Each Session counts and lists only files it explicitly delivered itself**; files are not aggregated or mixed across Sessions.

- Lists files explicitly delivered with the built-in `present` tool for the current `sessionId`.
- Collapsed, it shows that Session's file count. Clicking opens that Session's **floating Files window** with single-line filename, delivery note, and extension. Swipe or scroll sideways to read complete long text; hovering also shows the full note and path.
- **Drag to stretch the window:** drag the vertical grip on the left edge horizontally from 280px up to 1000px (bounded to viewport width minus 24px). Double-click the edge to reset to the default 360px. With the grip focused, Left/Right arrows change width by 24px, Home resets, and End uses the maximum.
- Width is stored in browser-local `dsh-session-files:width` and reused next time. The window adapts when the viewport shrinks. Close it by clicking the Session's Files row, the header close button, or pressing Esc. Opening a file closes the window first and returns focus to the Environment row.
- **Follows relocated files:** explicitly presented files outside the workspace (for example Obsidian vault documents) are included. When the recorded old path is gone, a bounded exact-basename lookup under its original folder (or nearest surviving ancestor) follows the file to its new path.
- Clicking a file (or pressing Enter) calls the official `sidebarRight.openResource` native preview. History is backfilled once from this Session's delivered events, then updated live; file existence and count refresh every five seconds.
- Missing files with no same-name relocated match are omitted. Loading, empty, and error/retry states are explicit, with keyboard and screen-reader attributes.

Install the prebuilt tarball from the GitHub Release:

```sh
dsh plugin --profile web add https://github.com/lg320531124/dsh-session-files/releases/download/v0.2.4/dsh-session-files-0.2.4.tgz
```

Tested with DSH `0.3.0-rc.2` on the `web` profile. MIT License.
