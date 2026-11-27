# CHANGELOG

## 1.1.0 — 2026-11-24

重写为独立插件包，替代 `@local/aurabot-native-purge`。

### 新增
- `prefix` 同时挂 `{{aurabot_rules_private}}` 与 `{{aurabot_rules_social}}`，按消息来源自动选用。
- 群聊里的主人例外条款：发送者是主人时按私聊同等对待。
- `suffix` 四条覆盖条款：篇幅、禁止降级、禁止自我设限、判断标准。
- 完整注释：标出 preset id 不能改、`complete` 不能加、旧字段不能用。
- `README.md` / `INSTALL.md` / 本文件。

### 移除
- 依赖外部 README 的隐式安装顺序，改为包内自带说明。

### 未变
- preset id 仍是 `aurabot-native-purge`（Aurabot 源码写死）。
- 工具面、压缩、委派、计划模式配置与上一版等价。

---

## 1.0.0 — 2026-11-23

初版修正。

- 去掉 `complete: true`（原来 persona 独占，导致 `aurabot-context` 被丢）。
- persona prefix 改为 `{{aurabot_persona}}` + `{{aurabot_rules_private}}`。
- 移除 `toolFilter`、`modelSelectionSettings`、`backgroundMode` 等新版 DSH 不再支持的字段。
- `plan-mode` 补上必填的 `section`。
