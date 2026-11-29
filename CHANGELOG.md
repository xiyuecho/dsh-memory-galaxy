# 更新记录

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
