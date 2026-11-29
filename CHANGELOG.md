# 更新记录

## 0.1.4

- **改：空星系面板去掉按钮，改成一句话。** 原来要用户点按钮、再把剪贴板里的话粘贴发出去，太绕；
  现在面板直接写「直接对 AI 说一句：总结过去记忆」，用户看完就知道怎么办。
  没有按钮、没有 postMessage、没有剪贴板操作——**零 token、零缓存影响**，纯界面文字。
- **修：历史会话不跨工作区。** `memory_harvest` 以前会扫描全部工作区的会话，A 工作区能读到 B 的对话。
  现在按会话记录里的 `cwd` 过滤，只认当前工作区；`read` 跨区直接报错。
  （踩坑：`session` 记录的 `cwd` 是顶层字段，不在 `data` 里，之前一直取到空值。）
- **修：备份按工作区隔离。** 备份从「所有工作区共用一个 `memory/`」改成 `~/.dsh/memory-galaxy/ws-<哈希>/`，
  一个工作区一个目录，互不串台。旧的全局备份会在首次开机时**复制**（不删）给第一个使用它的工作区，
  并留 `.migrated-to-ws` 标记，别的工作区不会重复认领。
- **新：`memory_write` 支持 `date`（YYYY-MM-DD）。** 补记旧事时填真实发生日期，
  `created` / `last_used` 都按那天算——衰减从那年起算，星图的「时间恒星」布局也会排在正确的一天，
  不会全挤在「今天」那颗星上。`memory_harvest` 输出的稿子现在每行带 `MM-DD`，模型据此知道该填哪天。

## 0.1.3

- **修：装上但没生效。** `client.js` 里注册的模块 id 原来写成 `dsh-memory-galaxy`（本地包名），
  而发布出去的包名是 `@xiyuecho/dsh-memory-galaxy`。DSH 要求两者一致，不一致时控制台报
  `duplicate factory registration` / `import failed`，界面端加载不起来。已改成读包名。
  （这是第一个真实用户安装时撞出来的 bug；作者本机因为包名恰好一致，一直没暴露。）
- **修：发布版不再带开发探针。** 原来会向 `127.0.0.1:8902` 发请求，在别人机器上只会刷一串 `ERR_CONNECTION_REFUSED` 红字。

## 0.1.2

- 插件详情页：新增 `locale/en.json`、`locale/zh.json`（插件管理器里显示的标题与描述，中英双语）和 `docs/DETAIL.md` / `DETAIL.zh.md` + `docs/preview.svg` 预览图
- README：安装章节改为「DSH 设置 → 插件 → 搜索包名」，把手工改 `cordis.patch.yml` 降级为备注
- 代码里不再出现任何人的机器名：`GENERIC` 目录清单改为运行时读取当前用户名，路径锚点改为工作区目录名

## 0.1.1

- 修掉 `lib/galaxy.js` 里硬编码的一个 Windows 用户名（属于隐私泄露）
- `lib/galaxy.js` 的扫描锚点改为从 `root` 和 `extraBases` 推导，不再写死 `dshtest` / `dsh测试`

## 0.1.0

首个版本。

- 六个工具：`memory_status` / `memory_search` / `memory_read` / `memory_write` / `memory_backup` / `memory_harvest`
- 3D 星图（iframe 内嵌渲染器），顶部「记忆」标签 + 右上角全屏
- 记忆索引注入每一轮上下文，启动与每小时自动保鲜
- 备份恢复：`~/.dsh/memory-galaxy`，主目录空则回填，只增不删
- 历史会话挖掘：扫描 `~/.dsh/sessions`，压成「人话稿」供总结
- 星图数据由插件自己从 `entries/*.md` 算出，**不依赖 Python**
