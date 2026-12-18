# dsh-session-files

[中文](#中文) · [English](#english)

## 中文

在 DSH 会话面板的 **环境** 栏增加一个 **文件** 入口，用来查看当前会话明确交付的文件。

- 只列当前 `sessionId` 通过内置 `present` 明确交付、且仍存在于会话工作区的文件；不扫描目录、不猜工具参数、不混入其他会话。
- 折叠时显示文件数量；点击后展开交付清单，显示文件名、交付说明和扩展名。同一路径重新交付时取最新说明。
- 单击文件（或键盘 Enter）调用官方 `sidebarRight.openResource`，直接在右侧原生预览打开：HTML 直接渲染，Markdown、Word、PDF、图片等交给 DSH 已有的预览器。
- 首次打开从本会话的历史 `deliverables/presented` 事件回填，之后随实时事件更新，每 5 秒校正一次文件和数量。
- 已删除文件、失效路径不显示；明确通过 `present` 交付的工作区外文件（例如 Obsidian 库里的文档）也会列出。读取失败有独立错误状态和重试；清单支持加载/空/错误态、`aria-expanded`、`aria-describedby` 与键盘操作。

### 安装

GitHub Release 提供预构建 `.tgz`；没有构建步骤、运行时依赖或配置项，也不需要 npm：

```sh
dsh plugin --profile web add https://github.com/lg320531124/dsh-session-files/releases/download/v0.1.1/dsh-session-files-0.1.1.tgz
```

也可以直接从源码安装：

```sh
dsh plugin --profile web add github:lg320531124/dsh-session-files
```

已在 DSH `0.3.0-rc.2`（Node v26.14.0，web profile）上安装和验证。安装后打开任意聊天会话，在右侧 **环境 → dsh ~** 下方看到 **文件 N**；点击展开清单，点击文件打开预览。

### 边界

- 只认显式 `present` 的交付。脚本生成但没有 `present` 的临时文件不会出现。
- Host 半边只提供一个本机会话的 JSON 元数据列表接口：仅 GET、仅回环地址、返回 `nosniff`；不接收调用方传入的文件路径，不读取文件内容，也不提供文件下载。文件打开仍由 DSH 官方右侧预览处理。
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

Adds a **Files** row to the Session panel's **Environment** section. It lists files explicitly delivered with the built-in `present` tool in the current session, shows how many still exist in the session workspace, and expands into a compact list with each file's name, delivery note, and extension. Clicking a file opens it through the official right-Sidebar native preview: HTML renders directly, while Markdown, Word, PDF, and images use DSH's existing previewers.

Only explicit `present` deliveries from this `sessionId` are listed. Missing or unreadable files are omitted. Explicitly delivered files outside the session workspace (for example an Obsidian vault document) are included. The Host side exposes a read-only, loopback-only, metadata-only JSON list endpoint and never reads file contents. No model calls, configuration, runtime dependencies, or build step.

Install the prebuilt tarball from the GitHub Release:

```sh
dsh plugin --profile web add https://github.com/lg320531124/dsh-session-files/releases/download/v0.1.1/dsh-session-files-0.1.1.tgz
```

Tested with DSH `0.3.0-rc.2` on the `web` profile. MIT License.
