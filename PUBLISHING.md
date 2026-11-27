# 发布说明

## 项目名称

dsh-aurabot-native-purge

## 版本

1.1.0

## 发布页建议

- 标题：dsh-aurabot-native-purge v1.1.0
- 摘要：Aurabot QQ 的 Purge 原生预设包，按消息来源切换私聊/群聊规则，并保留记忆、心情和时间上下文
- 资产：`dsh-aurabot-native-purge-1.1.0.zip`、`video/dsh-aurabot-native-purge-intro.mp4`、`video/旁白稿.md`

## 界面预览

发布前先看仓库会长什么样：

| 文件 | 内容 |
|---|---|
| `preview/01-repo-home.png` | 仓库首页首屏，含文件列表与 About 侧栏 |
| `preview/02-repo-full.png` | 完整 README 渲染 |
| `preview/03-release.png` | Release v1.1.0 页面与资产 |
| `preview/04-video.png` | 成片播放器 |
| `github-preview.html` | 可交互版，右下角三个按钮切换 |

预览用真实 `README.md` 经 marked 渲染，套 GitHub 的页面结构、字号与配色；徽章用本地样式按 GitHub 徽章样式重绘，因为离线环境取不到 shields.io。

## 参考页面

用户提供的 GitHub 搜索页：

https://github.com/search?q=Deepseek+Harness+Purge&type=repositories

当前搜索结果中可见的高星参考是 [zhaoshihang/dsh-purge](https://github.com/zhaoshihang/dsh-purge)，搜索摘要显示约 74 Stars。其页面采用顶部项目定位、版本与 Star 徽章、中文/英文入口、快速安装、目录结构、工作原理、Release 资产和变更记录的组织方式。本项目 README、RELEASE_NOTES.md 和资产清单按这个信息层级整理。

## 当前状态

项目文件、补丁、安装说明、README 中英双版、Release 说明、界面预览、旁白稿、导演稿和 MP4 已整理完成。

GitHub 仓库尚未创建：BrowserSkill 守护进程无法接管已登录浏览器，本机也没有 `gh` CLI 与可用 token，因此仓库地址与 Release 链接仍为空。`publish-github.ps1` 已写好并通过语法校验，具备 GitHub CLI 登录态后可一次完成建仓、推送与发布。

## 成片规格

- 时长 2 分 14 秒（134.49 秒），4033 帧，30fps
- 1920×1080，H.264 + AAC，约 31.7 MB
- 旁白按 10 段分别合成后拼接，段间 0.35 秒静音
- 音轨含低音量循环配乐与 27 处音效打点
- 全片逐帧渲染，帧间亮度差最小值 0.0651，无静止帧
