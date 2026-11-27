# 安装

## 前置检查

```powershell
$p = Join-Path $env:USERPROFILE '.dsh\profiles\desktop'
# 1) purge 是否已 apply 且重启过
Get-Content (Join-Path $env:USERPROFILE '.dsh\dsh-purge\applied.json')
# 2) asar 是否已解包
Get-Content (Join-Path $env:USERPROFILE '.dsh\dsh-purge\unpacked-asar.json')
# 3) aurabot 插件在不在
Test-Path (Join-Path $p 'node_modules\dsh-aurabot-qq')
```

三项都要有结果，缺一项先补前置。

## 第 1 步 · 卸掉旧预设包（如果装过）

```powershell
pnpm --dir "$env:USERPROFILE\.dsh\profiles\desktop" remove "@local/aurabot-native-purge"
```

同 id 的两个 bundle 不能共存。

## 第 2 步 · 装本包

方式一，插件管理器：选择本目录安装。

方式二，手工：

```powershell
pnpm --dir "$env:USERPROFILE\.dsh\profiles\desktop" add --save "file:完整的路径/dsh-aurabot-native-purge"
```

## 第 3 步 · 确认模型

**两层配置都要看**，`chatModels.groupDefault` 会盖掉全局：

```powershell
$n = "$env:USERPROFILE\.dsh\dsh-runtimes\dsh-primary-runtime\dependencies\node\bin\node.exe"
& $n -e "const c=require('$env:USERPROFILE/.dsh/plugins-data/aurabot/config.json'.replace(/\\/g,'/'));console.log('global:',c.model.provider+'/'+c.model.model);console.log('group:',c.chatModels.groupDefault.provider+'/'+c.chatModels.groupDefault.model)"
```

两边不一致就会"私聊能她不行"。

## 第 4 步 · 重建会话

预设只在建会话时读取：

```
POST http://127.0.0.1:<DSH端口>/aurabot/api/sessions/reset
Origin: http://127.0.0.1:<DSH端口>
Body: {}
```

或 QQ 里 `/reset 无限制模式`。

## 验收

```
[ ] 预设列表出现「Aurabot 原生 Purge」，id = aurabot-native-purge
[ ] 新会话能建，无 Unknown agent preset
[ ] 无 toolFilter is no longer supported
[ ] 无 PlanModeConfig needs a non-empty section
[ ] 群里主人发话能调动工具
[ ] 群里非主人发话被规则挡住
```

## 排查

| 现象 | 原因 | 处理 |
|---|---|---|
| `Unknown agent preset: aurabot-native-purge` | bundle 没注册 | 确认装到了 profile，重启 DSH |
| 她失忆、不知道时间 | persona 被加了 complete | 删掉 `complete` 字段 |
| 群里也当私聊 | prefix 里只放了 private 规则 | 用本包的 prefix |
| `finish_reason: content_filter` | 上游模型通道拦截 | 换 provider/model，改预设无效 |
| `400 MissingSessionID` | 用了 opencode-go | 换 maxdle 或 deepseek-account |

## 回滚

```powershell
pnpm --dir "$env:USERPROFILE\.dsh\profiles\desktop" remove dsh-aurabot-native-purge
```

QQ 里 `/reset` 切回普通模式即可，旧的 Aurabot 预设都还在。
