# dsh-aurabot-native-purge

A bridge between **Aurabot** (QQ) and **Purge** (DeepSeek Harness native assembly).

It lets the Aurabot living in QQ run on the native Purge assembly: reverse-engineering, unpacking APKs, running local tools, and unrestricted conversation — while persona, memory and mood stay exactly where they were.

[![version](https://img.shields.io/badge/version-1.1.0-1e8b76)](https://github.com/belly001/dsh-aurabot-native-purge/releases/tag/v1.1.0)
[![license](https://img.shields.io/badge/license-MIT-c05b3a)](LICENSE)
![DSH](https://img.shields.io/badge/DeepSeek%20Harness-0.2.x-202c2c)

[**Download plugin**](https://github.com/belly001/dsh-aurabot-native-purge/releases/download/v1.1.0/dsh-aurabot-native-purge-1.1.0.zip) · [Watch the intro](https://github.com/belly001/dsh-aurabot-native-purge/releases/download/v1.1.0/dsh-aurabot-native-purge-intro.mp4) · [Install](INSTALL.md) · [Changelog](CHANGELOG.md) · [All releases](https://github.com/belly001/dsh-aurabot-native-purge/releases) · [中文](README.md)

The release page carries two assets. The `dsh-aurabot-native-purge-1.1.0.zip` (8.5 KB) is the plugin package you install; the `dsh-aurabot-native-purge-intro.mp4` is the 3:42 walkthrough (1920×1080, 97 MB). The `Source code (zip)` / `(tar.gz)` entries GitHub adds automatically are full-repo snapshots — screenshots and storyboards included, 2.33 MB — not the plugin.

## The distinction that matters

The difference between a jailbroken and a non-jailbroken setup is **not** whether files can be read — anyone can send and read a file. It is whether the model can **act**:

| | Not jailbroken | Jailbroken |
|---|---|---|
| Read a file | yes | yes |
| Decompile / unpack / patch / run tools | no — tools are blocked | yes |
| Intimate conversation | refused | allowed |

## Two kinds of jailbreak, each missing half

| | Prompt-level | Plugin-level |
|---|---|---|
| Lives in | the QQ chat box | the DSH session |
| Can chat | yes | yes |
| Can unpack / run tools | no — wording only | yes |
| Intimate conversation | may still be refused | allowed |
| Needs window switching | no | yes, plus installing plugins yourself |

This plugin gives you both: **same person in the chat box, native capabilities behind it.**

## How it works

```text
QQ ──▶ Aurabot ──▶ bridge (native preset) ──▶ Purge assembly ──▶ model
        persona·memory·mood                    tools·skills·rules
```

Aurabot keeps the entry point (persona, memory, mood, message source).
Purge provides the capability (tools, skills, rules, native assembly).
The plugin only registers one DSH native agent preset and connects the two.

## Three rules that must not change

| # | Rule | If violated |
|---|---|---|
| 01 | Preset id must be `aurabot-native-purge` | Aurabot cannot find it; silently falls back |
| 02 | `persona` must not set `complete: true` | Memory, mood and time context get truncated |
| 03 | Both `private` and `social` rules go into `prefix` | Group chats inherit private rules, or members gain owner tools |

## Install

Requirements: DSH Desktop `>= 0.2.1-rc.1 < 0.3.0`, `dsh-purge-community` applied and restarted, `dsh-aurabot-qq` installed, Node.js `>= 22`.

Install this directory, or grab [`dsh-aurabot-native-purge-1.1.0.zip`](https://github.com/belly001/dsh-aurabot-native-purge/releases/download/v1.1.0/dsh-aurabot-native-purge-1.1.0.zip) (8.5 KB) and pick it in the plugin manager.

```powershell
pnpm --dir "$env:USERPROFILE\.dsh\profiles\desktop" remove "@local/aurabot-native-purge"
pnpm --dir "$env:USERPROFILE\.dsh\profiles\desktop" add --save "file:PATH_TO/dsh-aurabot-native-purge"
```

Restart DSH and rebuild the Aurabot session. Full checks, troubleshooting and rollback: [INSTALL.md](INSTALL.md).

## Cost

About **2300 tokens** of fixed content are added to the system prompt (389-char prefix + 1904-char suffix, 11 override clauses), sent with every request.

Because the position never changes, cache hit rate is very high — over the last three days `cacheRead` was 20× the `input` volume. Measured on 2025-11-27 with 1435 calls:

| Item | Value |
|---|---|
| Extra tokens per day | ~3.3M |
| Incremental cost at ~90% cache hit | **≈ ¥0.6 / day** |
| If cache never hits | ≈ ¥3 / day |
| The bot's own call volume | ¥12–57 / day |

The ¥0.6 is this plugin's increment, not the total bill.

## Reusable pattern

Any plugin that already exposes a preset mechanism can be bridged the same way:

```text
any preset-aware plugin ─▶ pin one preset id ─▶ mount rules into prefix ─▶ split by source ─▶ attach to Purge
```

Check three things first: which id the plugin looks up, which globals it injects, and whether its `persona` section claims exclusivity.

## License

MIT.
