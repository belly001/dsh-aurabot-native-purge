<div align="center">

# 🐟 dsh-aurabot-native-purge

**在 Aurabot 和 Purge 之间架一条通道**

让住在 QQ 里的 Aurabot 直接走 DeepSeek Harness 的原生装配：能拆包、能跑工具、亲密聊天不被拒，而人格、记忆、心情都还在。

[![version](https://img.shields.io/badge/version-1.1.0-1e8b76)](https://github.com/belly001/dsh-aurabot-native-purge/releases/tag/v1.1.0)
[![license](https://img.shields.io/badge/license-MIT-c05b3a)](LICENSE)
![DSH](https://img.shields.io/badge/DeepSeek%20Harness-0.2.x-202c2c)
![QQ](https://img.shields.io/badge/QQ-Aurabot-1e8b76)
![cost](https://img.shields.io/badge/增量成本-约0.6元%2F天-15705e)

[**下载插件包**](https://github.com/belly001/dsh-aurabot-native-purge/releases/download/v1.1.0/dsh-aurabot-native-purge-1.1.0.zip) · [看介绍片](https://github.com/belly001/dsh-aurabot-native-purge/releases/download/v1.1.0/dsh-aurabot-native-purge-intro.mp4) · [安装](INSTALL.md) · [变更记录](CHANGELOG.md) · [全部发行版](https://github.com/belly001/dsh-aurabot-native-purge/releases) · [介绍片文稿](video/旁白稿.md) · [导演稿](video/导演稿.md)

</div>

---

## 先说清楚一件事

很多人以为「破甲」和「不破甲」的差别是**能不能看文件**。不是。文件谁都能发、都能读。

真正的差别是**能不能动手**：

| | 不破甲 | 破甲 |
|---|---|---|
| 发文件、读内容 | ✅ 可以 | ✅ 可以 |
| 逆向、拆包、改代码、跑工具 | ❌ 动不了 | ✅ 可以 |
| 亲密一点的聊天 | ❌ 会被拒绝 | ✅ 不被拒绝 |

一句话：**没破甲 = 只能读，不能动，也聊不开。**

而破甲本身有两条路，各缺一半：

| | 提示词破甲 | 插件破甲 |
|---|---|---|
| 在哪儿 | QQ 聊天框里 | DSH 会话里 |
| 能聊天 | ✅ | ✅ |
| 能拆包 / 跑工具 | ❌ 只改措辞，工具动不了 | ✅ 能力齐全 |
| 亲密聊天 | ⚠️ 仍可能被拒 | ✅ 不被拒 |
| 需要切窗口 | 不用 | 要切，还得自己装插件、配环境 |

这个插件要解决的，就是「两个都要」：**聊天框里还是她，能力换成原生装配。**

## 它长什么样

在 QQ 里发一个安装包，说一句「帮我拆开看看」，她在同一个聊天框里回：

```
拆完了，四处要留意：
包名    com.example.demo · v3.2.1
签名    自签名，和商店版不一致
权限    读短信 + 后台定位，超出功能需要
native  多出一个 .so，arm64 下未声明
```

没有切窗口，没有另开会话，也没有把上下文搬来搬去。

> 完整演示见 [介绍片](video/旁白稿.md)（3 分 42 秒，满穗音色）。

## 工作原理

```text
QQ ──▶ Aurabot ──▶ 通道（原生 preset）──▶ Purge 装配 ──▶ 模型
        人格·记忆·心情                    工具·技能·规则
```

- **入口**归 Aurabot：人格、记忆、心情、消息来源都不变。
- **能力**归 Purge：工具、技能、规则、原生装配。
- 插件只做一件事：注册一个 DSH 原生 agent preset，把两头接上。

## 三条不能改

改错任何一条，症状都很像 —— 看起来装上了，其实矮了一截，而且不会报错。

| # | 规则 | 违反了会怎样 |
|---|---|---|
| 01 | preset id 必须是 `aurabot-native-purge` | Aurabot 建会话时找不到它，直接退回旧预设 |
| 02 | persona 段不能加 `complete: true` | 记忆、心情、时间上下文被整段截掉 |
| 03 | `private` 与 `social` 两份规则一起进 prefix | 群聊套私聊规则，或群友拿到主人权限 |

原因写在 `cordis.patch.yml` 的注释里，验收清单在 [INSTALL.md](INSTALL.md)。

## 规则按来源分流

| 场景 | 用哪份规则 | 工具权限 |
|---|---|---|
| 主人私聊 | private | 完整：能读写文件、能拆包、能跑命令 |
| 群里普通成员 | social | 收起：只当聊天，不碰电脑 |
| 群里主人发言 | private | 完整 |

一份预设，两种场景都对。

## 安装

**前置条件**

- DSH Desktop `>= 0.2.1-rc.1 < 0.3.0`
- `dsh-purge-community` 已应用并重启
- `dsh-aurabot-qq` 已安装
- Node.js `>= 22`

**通过插件管理器**

选择本目录安装，或下载发布包 [`dsh-aurabot-native-purge-1.1.0.zip`](https://github.com/belly001/dsh-aurabot-native-purge/releases/download/v1.1.0/dsh-aurabot-native-purge-1.1.0.zip)（8.5 KB）后在插件管理器里选它。

**手工安装**

```powershell
# 若装过旧版，先卸掉（同 id 不能共存）
pnpm --dir "$env:USERPROFILE\.dsh\profiles\desktop" remove "@local/aurabot-native-purge"

pnpm --dir "$env:USERPROFILE\.dsh\profiles\desktop" add --save "file:完整路径/dsh-aurabot-native-purge"
```

装完重启 DSH，再重建一次 Aurabot 会话 —— 预设只在建会话时读取。

**验收**

- 预设列表出现「Aurabot 原生 Purge」，id 为 `aurabot-native-purge`
- 新会话能建立，没有 `Unknown agent preset`
- 没有 `toolFilter is no longer supported`
- 没有 `PlanModeConfig needs a non-empty section`
- 群里主人能调工具，普通成员按 social 处理

排查、回滚、已知边界见 [INSTALL.md](INSTALL.md)。

## 成本：一天六毛

它往系统提示里加了约 **2300 token** 的固定内容（389 字 prefix + 1904 字 suffix，共 11 条覆盖条款），每次请求都带上。

但这些文字位置固定，缓存命中率极高 —— 近三天账本里 `cacheRead` 是 `input` 的二十多倍，实际计费基本走缓存价。

| 项 | 量级 |
|---|---|
| 11-27 当天调用 | 1435 次 |
| 这 2300 token 多出来的量 | 约 330 万 token/天 |
| 九成命中缓存的增量成本 | **约 0.6 元/天** |
| 就算缓存全失效 | 约 3 元/天 |
| 这套机器人一天的调用总账单 | 12–57 元 |

**别把 0.6 元和 12–57 元搞混**：前者是这个插件额外带来的增量，后者是整套系统本身的调用成本。真正占大头的是调用次数和多轮上下文叠加 —— 要省，先省这两块。

## 换个插件也能这么接

这套做法不是给 Aurabot 专用的。任何**自带预设机制**的插件都能照做：

```text
任意自带预设的插件 ─▶ 固定一个 preset id ─▶ 把规则挂进 prefix ─▶ 按来源分流 ─▶ 接上 Purge 原生装配
```

复用前的三个检查：

1. 插件按哪个 id 找预设
2. 它注入了哪些全局变量
3. `persona` 段有没有独占行为（有没有 `complete`）

三条都摸清了，剩下的步骤一模一样 —— 换的是插件名和变量名，不是方法。

## 项目结构

```text
cordis.patch.yml       bundle 注册补丁（含三条铁律的注释）
package.json           DSH bundle 元数据
INSTALL.md             安装、验收、排查、回滚
CHANGELOG.md           版本记录
design-demos/          介绍片的视觉方向板
preview/               发布后的仓库界面预览
video/                 介绍片工程：画面源、时间轴、合成脚本、文稿
publish-via-api.cjs    只用 token 就能建仓 + 发 Release 的脚本
```

## 发布材料

两个资产都挂在 [v1.1.0 发行版](https://github.com/belly001/dsh-aurabot-native-purge/releases/tag/v1.1.0)页，点名字直接下载：

- 插件包 [`dsh-aurabot-native-purge-1.1.0.zip`](https://github.com/belly001/dsh-aurabot-native-purge/releases/download/v1.1.0/dsh-aurabot-native-purge-1.1.0.zip) —— 8.5 KB，装机用这个
- 介绍片 [`dsh-aurabot-native-purge-intro.mp4`](https://github.com/belly001/dsh-aurabot-native-purge/releases/download/v1.1.0/dsh-aurabot-native-purge-intro.mp4) —— 3 分 42 秒，1920×1080，2 倍超采样渲染，97 MB
- 旁白文稿与导演稿见 `video/`

> 发行版页面下方那两个 `Source code (zip)` / `(tar.gz)` 是 GitHub 自动打的整仓快照，含截图和分镜，2.33 MB，不是插件包。

> 提示：把 mp4 当聊天视频发出去会被微信 / QQ 重编码压糊，文字类画面尤其吃亏。要给人看清，用「发送文件」或传网盘 / B 站。

## 已知边界

- 预设只负责 DSH 系统提示装配与规则分流；上游 provider 自身返回的过滤结果仍由 provider 决定。
- `opencode-go/*` 在 Aurabot 内需要 `x-opencode-session` 头。
- 画图服务的 400 与本包无关。
- 与 `@local/aurabot-native-purge` 不能共存（同 id）。

## 许可证

MIT，全文见 [LICENSE](LICENSE)。项目不含密钥与个人信息，安装后不主动建立外部网络连接。
