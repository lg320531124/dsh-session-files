# dsh-session-files

在 DSH 会话面板的 **环境** 栏增加一个 **文件** 入口。

- 只列当前 `sessionId` 通过内置 `present` 明确交付、且仍存在于会话工作区的文件；不扫描目录、不猜工具参数、不混入其他会话。
- 折叠时显示文件数量。点击后展开交付清单，显示文件名、交付说明和扩展名；同名同路径重交取最新说明。
- 单击文件（或键盘 Enter）通过右侧原生预览直接打开：HTML 直接渲染，Markdown、Word、PDF、图片等交给 DSH 已有的预览器。
- 首次打开从本会话的历史 `deliverables/presented` 事件回填，之后随实时事件更新，每 5 秒校正一次文件和数量。
- 已删除文件、失效路径和工作区外路径不显示。

## 边界

- 只认显式 `present` 的交付。脚本生成但没有 `present` 的临时文件不会出现。
- 这是只读的元数据入口：Host 只提供一个本机会话的 JSON 列表接口，不读取文件内容或提供下载；文件打开仍走 DSH 原生预览。
- 不新增模型调用、配置项或依赖 Knit。卸载插件后入口和接口消失。

## 开发

```sh
npm test
node --check index.js
node --check client.js
```

## 本次卸载迁移

插件启动时顺带清理旧 Knit 留在当前浏览器里的本地偏好键 `dsh-knit:*`（排序、类型、收藏等）；仅删除这个前缀，不触碰 DSH 或其他插件的 localStorage。Knit 的 Host 持久化索引（`~/.dsh/storages/knit_index`）和 profile 安装记录已单独清除。
