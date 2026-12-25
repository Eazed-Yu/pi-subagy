# pi-subagy

[![CI](https://github.com/Eazed-Yu/pi-subagy/actions/workflows/ci.yml/badge.svg)](https://github.com/Eazed-Yu/pi-subagy/actions/workflows/ci.yml) [![MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE) [![Node.js](https://img.shields.io/badge/node-%E2%89%A522.19-43853d.svg)](package.json)

[English](README.md)

让 Pi 主模型负责规划与验收，把批量阅读、机械修改、文档整理等工作交给本地已登录的 agy。子任务默认使用 Gemini Neon Medium，不改变 Pi 的主模型设置。

> **子任务默认自动批准全部工具操作。** 每次委派都会启用 `--dangerously-skip-permissions`。agy 能以你的系统权限执行命令和修改文件，范围可以超出当前目录。只在可信项目中加载。需要隔离时，请使用独立账户或临时环境。

## 快速开始

适用于 Linux 和 macOS，要求 Node.js 22.19+ 以及支持 TypeBox 的 Pi。开发环境为 Pi 1.11.0 和 agy 1.6.4。请单独安装官方 agy CLI，确保 PATH 包含其安装目录。未登录时执行 `agy login`。

### 从 GitHub 安装

```sh
agy login --status
pi install git:github.com/Eazed-Yu/pi-subagy
```

重启 Pi 或执行 `/reload`，让主模型调用 `subagy_info` 确认安装。卸载请执行 `pi remove git:github.com/Eazed-Yu/pi-subagy`。如果已经从本地目录安装，保留一种安装方式即可。

### 本地开发

在插件仓库根目录临时加载扩展。

```sh
agy login --status
pi -e ./extensions/subagy/index.ts
```

长期使用可在仓库根目录执行 `pi install "$PWD"`，然后重启 Pi。从同一目录执行 `pi remove "$PWD"` 可卸载。运行时依赖由 Pi 提供。

可以直接对主模型说：

> 先用 subagy_info 查询 Neon 和额度，再委派 Neon 批量整理 src/ 中的导出函数。只返回简表，不改文件。你负责抽查并总结。

## 两个工具

### subagy_info

传入 `{}`。检查登录后实时查询版本、完整模型 ID、推理档位、各组共享的剩余额度及可用的重置时间。各查询命令分别限时 15 秒。某项查询失败时仍显示其他结果。

### subagy

```json
{
  "task": "指南已重命名，请批量更新 docs/ 中对应的 Markdown 链接，列出修改的文件。",
  "model": "gemini-4-neon-medium",
  "timeoutSeconds": 300
}
```

只有 `task` 必填，最多 100,000 个 UTF-8 字节。写清任务范围、约束和验收标准。每个任务在 Pi 当前工作目录启动独立会话，不自动转发主模型的聊天记录。模型和超时默认值如上。更换模型时使用 `subagy_info` 返回的完整 ID。超时可设置为 1 至 1800 的整数秒，包含登录检查。

工具返回最终文本及请求的模型、耗时、退出码和截断标记。单次 CLI 调用的标准输出和错误输出合计上限为 2 MiB，回复文本超过 50 KiB 时截断并提示。主模型自行决定何时查询额度和更换模型。插件不会自动重试或切换模型。

## 认证与权限

插件直接启动 PATH 中的 agy，不经过 Shell。每次调用先检查 `agy login --status`。工具不提供 API Key、服务地址、任意 CLI 参数或程序路径配置。子进程只继承 PATH 的绝对路径项，以及 HOME、USER、LANG、LC_ALL、TMPDIR 和 XDG 配置、数据、缓存目录变量。外部 API Key 和云凭据环境变量不传递。委派时启用 `--no-server` 并禁用斜杠命令展开。

请确认 PATH、本地账号和 CLI 设置可信。插件无法审计 agy 或其执行的命令从磁盘读取的所有凭据，包括项目配置。使用本地登录态仍会访问在线服务和消耗账号额度。任务文本可能出现在进程参数和 agy 日志中，请勿包含密钥。

## 常见问题

- **找不到命令或登录失效**。在运行 Pi 的同一账号下检查 `command -v agy`、`agy --version` 和 `agy login --status`。
- **模型不可用或额度耗尽**。用 `subagy_info` 查看完整 ID 和共享限额，同组切换仍然消耗同一组额度。
- **取消或超时**。插件向进程组发送 SIGTERM，三秒后仍未退出则发送 SIGKILL。脱离进程组的后代进程可能继续运行。已完成的修改不会回滚，重试前先检查工作区。
- **输出异常**。检查 `agy models` 和 `agy usage --json` 的格式。输出太大时可拆分任务并要求简短汇报。原始错误流不会直接转发给主模型。

## 开发

```sh
npm ci
npm run check
npm run format
```

检查包含 TypeScript、Biome 和 Vitest。测试使用模拟 CLI，无需账号和真实额度。GitHub Actions 覆盖 Linux、macOS 和 Node 22、24。工具定义位于 `src/tools`，CLI 适配位于 `src/agy`，进程管理位于 `src/process`。

[贡献指南](CONTRIBUTING.md) · [安全报告](SECURITY.md) · [MIT](LICENSE) © 2026 Eazed (Eazed-Yu)
