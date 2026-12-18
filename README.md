# dsh-session-files

[中文](#中文) · [English](#english)

## 中文

在 DSH 会话面板的 **环境** 栏增加一个 **文件** 入口，用来查看**所有会话**明确交付的文件。

- **全局聚合**：通过 DSH 的 `ctx.sessionQuery` 读取全部逻辑会话的 `deliverables/presented` 记录，不再只统计当前 `sessionId`。首次使用时逐会话回填一次，之后随实时 `session/event` 更新；不会在每次轮询重读旧会话日志。
- **全局计数**：折叠行显示所有会话中仍存在的交付文件总数。同一个文件被多个会话/多轮重复交付时只计一次，归在最近交付它的会话下；不同会话的计数之和等于全局总数。
- **按会话分组**：展开后先显示会话标题与文件数，下面列出该会话最近交付的现存文件，显示文件名、交付说明和扩展名。会话按最近交付时间排序。
- **原生直开**：单击文件（或键盘 Enter）调用官方 `sidebarRight.openResource`，直接在右侧原生预览打开：HTML 直接渲染，Markdown、Word、PDF、图片等交给 DSH 已有的预览器。
- **只列现存的显式交付**：已删除或不可读的文件不显示；明确通过 `present` 交付的工作区外文件（例如 Obsidian 库里的文档）也会列出。脚本生成但没有 `present` 的文件不猜、不出现。
- 读取失败有独立错误状态和重试；清单支持加载/空/错误/截断态、`aria-expanded`、`aria-describedby`、分组标签与键盘操作。

### 安装

GitHub Release 提供预构建 `.tgz`；没有构建步骤、运行时依赖或配置项，也不需要 npm：

```sh
dsh plugin --profile web add https://github.com/lg320531124/dsh-session-files/releases/download/v0.2.0/dsh-session-files-0.2.0.tgz
```

也可以直接从源码安装：

```sh
dsh plugin --profile web add github:lg320531124/dsh-session-files
```

已在 DSH `0.3.0-rc.2`（Node v26.14.0，web profile）上安装和验证。安装后打开任意聊天会话，在右侧 **环境 → dsh ~** 下方看到 **文件 N**；点击展开全局分组清单，点击文件打开预览。

### 边界

- Host 半边只提供一个本机会话元数据列表接口：仅 GET、仅回环地址、返回 `nosniff`；不接收调用方传入的文件路径，不扫描目录，不读取文件内容，也不提供文件下载。文件打开仍由 DSH 官方右侧预览处理。
- 依赖 DSH 自带 `sessionQuery` 服务读取历史会话；正在运行的会话事件由 `session/event` 实时补充。
- 单次响应最多返回 `500` 个文件；`total` 与每个会话的计数仍统计全部现存文件，超限时清单底部注明截断。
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

Adds a global **Files** row to the Session panel's **Environment** section for files explicitly delivered with the built-in `present` tool.

- Reads every logical session's `deliverables/presented` events through DSH's `ctx.sessionQuery`; history is backfilled once per session and later deliveries and titles update from live `session/event` notifications without re-reading unchanged logs on each poll.
- Shows the total count of existing delivered files across all sessions. A file delivered more than once is counted once, under the session that delivered it most recently, so per-session counts sum to the global total.
- Expanding groups files by session title with each session's count, followed by filename, delivery note, and extension. Sessions are ordered by their newest delivered file.
- Clicking a file (or pressing Enter) calls the official `sidebarRight.openResource` and opens it directly in the right-Sidebar native preview: HTML renders directly, while Markdown, Word, PDF, and images use DSH's existing previewers.
- Only explicit `present` deliveries are considered. Missing or unreadable files are omitted. Explicitly delivered files outside their session workspace (for example an Obsidian vault document) are included.
- Loading, empty, error/retry, and truncation states are explicit. The Host exposes a read-only, loopback-only, GET-only metadata endpoint and never reads file contents or provides downloads. No model calls, configuration, runtime dependencies, or build step.

Install the prebuilt tarball from the GitHub Release:

```sh
dsh plugin --profile web add https://github.com/lg320531124/dsh-session-files/releases/download/v0.2.0/dsh-session-files-0.2.0.tgz
```

Requires DSH's `sessionQuery` service (present in the shipped web profile); tested with DSH `0.3.0-rc.2` on Node v26.14.0. At most 500 files are returned in one response; total and per-session counts still cover all existing files, and the list notes when truncated. MIT License.
