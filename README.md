# dsh-session-files

[中文](#中文) · [English](#english)

## 中文

在 DSH 会话面板的 **环境** 栏增加一个 **文件** 入口。**每个会话只统计并展示这个会话自己明确交付的文件**，不同会话之间不汇总、不混在一起。

- 只列当前 `sessionId` 通过内置 `present` 明确交付的文件，不猜工具参数、不扫描无关目录、不混入其他会话。
- 折叠时显示本会话的文件数量；点击后展开本会话的交付清单，显示文件名、交付说明和扩展名。同一路径重新交付时取最新说明。
- **长名字直接换行**：完整文件名自动换行，不再只显示省略号；交付说明最多显示两行，悬停可看完整说明与路径。展开清单顶部的 **字号 A− 100% A+** 可按 85% / 100% / 115% / 130% 四档调整字号，只作用于文件清单，偏好记在浏览器的 `dsh-session-files:zoom`，不改动 DSH 全局缩放。
- **跟踪搬家后的文件**：明确交付的工作区外文件也会列出（例如 Obsidian 库里的文档）。如果记录时的旧路径已不存在，会在原记录目录（若该目录也已不存在，则从其最近的仍存在上级目录开始）做有界、同名的查找，找到后改用新路径展示与打开。这修复了 Obsidian 目录整理后旧 `present` 路径失效、会话显示 0 的问题。
- 单击文件（或键盘 Enter）调用官方 `sidebarRight.openResource`，直接在右侧原生预览打开：HTML 直接渲染，Markdown、Word、PDF、图片等交给 DSH 已有的预览器。
- 首次打开从本会话的历史 `deliverables/presented` 事件回填，之后随实时事件更新，每 5 秒刷新文件存在状态与数量。
- 真正已删除且找不到同名文件的路径不显示。读取失败有独立错误状态和重试；清单支持加载/空/错误态、`aria-expanded`、`aria-describedby` 与键盘操作。

### 安装

GitHub Release 提供预构建 `.tgz`；没有构建步骤、运行时依赖或配置项，也不需要 npm：

```sh
dsh plugin --profile web add https://github.com/lg320531124/dsh-session-files/releases/download/v0.2.2/dsh-session-files-0.2.2.tgz
```

也可以直接从源码安装：

```sh
dsh plugin --profile web add github:lg320531124/dsh-session-files
```

已在 DSH `0.3.0-rc.2`（Node v26.14.0，web profile）上安装和验证。安装后打开任意聊天会话，在右侧 **环境 → 项目目录** 下方看到该会话的 **文件 N**；点击展开清单，点击文件打开预览。

### 边界

- 只认显式 `present` 的交付。脚本生成但没有 `present` 的临时文件不会出现。
- 搬家查找只匹配**完全相同的文件名**，范围限在原记录位置附近（深度最多 6 层、最多检查 400 个目录，并忽略隐藏目录与 `node_modules`）。同名文件有多个候选时，优先原目录层级更近者，其次最近修改者。结果缓存 60 秒后重新核对；文件重命名则无法匹配。
- Host 半边只提供一个单会话的 JSON 元数据列表接口：仅 GET、仅回环地址、返回 `nosniff`；不接收调用方传入的文件路径，不扫描无关目录，不读取文件内容，也不提供文件下载。文件打开仍由 DSH 官方右侧预览处理。
- 字号只保存一个本机浏览器偏好 `dsh-session-files:zoom`，无其它配置或持久数据；卸载插件后可手动清除该 localStorage 键。
- 不新增模型调用。卸载插件（`dsh plugin --profile web remove dsh-session-files`）后入口、样式和接口消失。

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

- Lists files explicitly delivered with the built-in `present` tool for the current `sessionId`. It does not guess tool parameters or mix in other Sessions.
- Collapsed, it shows that Session's file count. Expanded, it shows that Session's delivery list with filename, delivery note, and extension. A repeated delivery for one path keeps the newest note.
- **Long names wrap in full** instead of being cut off after one line. Delivery notes show up to two lines; hovering reveals the full note and path. At the top of the expanded list, **Text A− 100% A+** adjusts the file-list text size between 85% / 100% / 115% / 130% without changing DSH's global zoom. The choice is stored in browser localStorage under `dsh-session-files:zoom`.
- **Follows relocated files:** explicitly delivered files outside the workspace (for example an Obsidian vault document) are included. When the recorded old path is gone, a bounded same-filename lookup under its original folder (or the nearest surviving ancestor if that folder was removed too) finds the relocated file and reports/opens its new path. This fixes Sessions showing 0 after an Obsidian folder reorganization invalidated old `present` paths.
- Clicking a file (or pressing Enter) calls the official `sidebarRight.openResource` and opens it directly in the right-Sidebar native preview: HTML renders directly, while Markdown, Word, PDF, and images use DSH's existing previewers.
- History is backfilled once from this Session's `deliverables/presented` events; later updates come from live events, and every five seconds file existence and count are refreshed.
- Missing files with no same-name relocated match are omitted. Loading, empty, and error/retry states are explicit, with `aria-expanded`, `aria-describedby`, and keyboard support.

Install the prebuilt tarball from the GitHub Release:

```sh
dsh plugin --profile web add https://github.com/lg320531124/dsh-session-files/releases/download/v0.2.2/dsh-session-files-0.2.2.tgz
```

Tested with DSH `0.3.0-rc.2` on the `web` profile.

Boundaries: only explicit `present` deliveries. Relocation lookup matches the exact basename only, within at most 6 directory levels and 400 inspected directories below the original location, skipping hidden directories and `node_modules`. Multiple matches prefer the nearest original depth, then the newest modification time. Results are cached for 60 seconds; renamed files cannot be matched. The Host exposes a read-only, loopback-only, GET-only metadata endpoint for one Session and never reads file contents or provides downloads. The only stored preference is browser-local `dsh-session-files:zoom`; no model calls, configuration, runtime dependencies, or build step. MIT License.
