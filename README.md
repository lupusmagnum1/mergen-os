<div align="center">

# Mergen OS

### An AI assistant for your PC that **asks before it acts** — and keeps receipts.

Local-first. Bring your own model. Every file write, message or command waits for your **Approve** button, and a kill switch stops everything instantly.

[![License: AGPL-3.0](https://img.shields.io/badge/license-AGPL--3.0-blue)](LICENSE)
[![Node 24+](https://img.shields.io/badge/node-24%2B-339933)](docs/INSTALL.md)
[![Tests](https://img.shields.io/badge/tests-2%2C380%2B%20passing-brightgreen)](#tests)
[![Platform](https://img.shields.io/badge/platform-Windows%2010%2F11-0078D6)](docs/INSTALL.md)
[![Latest release](https://img.shields.io/github/v/release/lupusmagnum1/mergen-os)](https://github.com/lupusmagnum1/mergen-os/releases/latest)

**[▶ Try the 60-second demo in your browser](https://lupusmagnum1.github.io/mergen-os/demo/)** (simulated, no install) · [Türkçe](README.tr.md) · [Install](docs/INSTALL.md) · [Security model](docs/SECURITY-MODEL.md) · [Architecture](docs/ARCHITECTURE.md)

<img src="docs/media/approval-card.png" alt="Mergen asks for approval before writing a file: it shows what it wants to do, which of your requests caused it, and the exact path and content" width="760">

</div>

---

## Why another AI assistant?

Most agents are impressive until they do something you did not want. Mergen is built around the opposite promise:

| | Typical agent | **Mergen OS** |
|---|---|---|
| Writes files, sends mail, runs commands | Just does it | **Waits for your approval**, showing the exact change and *why* it wants it |
| Your data | Sent to a vendor cloud | **Stays on your PC** (SQLite). Nothing leaves without a visible counter and your say-so |
| Something goes wrong | Hope | **Kill switch**, one-step undo, daily receipt of everything it did |
| Which model | Whatever the vendor picked | **Yours**: Gemini, OpenAI, Anthropic, OpenRouter, Ollama or a local server |
| Does it still work next month? | Unknown | **Tests itself every week** and tells you when it got worse |

```
you      › create a to-do list: review the supplier quote, draft a follow-up to Nordbau
mergen   › Added to your to-do list: …                       (instant, no model needed)

you      › write weekly-summary.txt in my workspace: "3 quotes sent this week"
mergen   › Queued for your approval (#1).                    (nothing was written yet)
           ↳ Wants to write a file · “write weekly-summary.txt …” · path + content shown
```

## What you get

- **A command HUD in your browser** — chat, voice ("Hey Mergen"), approvals, daily briefing, 12 languages.
- **Nixy, a floating desktop notch** — quick shortcuts and live meeting whispers (real-time objection radar, memory cards) while you are on a call.
- **Unified local memory** — meetings, CRM, notes and chats in one **FTS5 + sqlite-vec** hybrid search, shared by the HUD, Nixy and Ask Mergen.
- **A B2B / export CRM** — companies, accounts, deals, quotes, price tiers, certificates and weekly management reports. One click loads a demo company so you can look around.
- **A creative studio** — long-form video pipeline with a local voice (11 languages) and approval-gated rendering.
- **A developer copilot** — plans, applies and reviews code changes in a sandboxed checkout; you approve every diff.
- **Plug-in everywhere** — an OpenAI-compatible local endpoint (Open WebUI, Raycast, Obsidian…) and an MCP server (Claude Code, Codex, VS Code), with the same approval gate on every tool.

<table>
<tr>
<td width="50%"><img src="docs/media/business-hub.png" alt="Business Hub with a demo company: pipeline, outreach funnel, country distribution and weekly activity"></td>
<td width="50%"><img src="docs/media/nixy-live-meeting.gif" alt="Nixy live meeting whisper"></td>
</tr>
<tr>
<td align="center"><sub>Business Hub (demo company)</sub></td>
<td align="center"><sub>Live meeting whisper (WASAPI loopback, works with Bluetooth headsets)</sub></td>
</tr>
</table>

---

## 3-Minute Quick Start (Windows 10/11, no admin rights)

1. **Download** the [latest release](https://github.com/lupusmagnum1/mergen-os/releases/latest) (or clone this repo).
2. **Double-click `Install-Mergen.cmd`.** It sets up a pinned, SHA-256-verified portable Node.js 24 if you have none, and an isolated Python `.venv` for the optional voice, meeting and Nixy sidecars.
3. **Open <http://localhost:3000>.** A two-minute wizard asks what you do and enables only the modules you want (**Personal**, **B2B Export**, **Creator**, **Developer**). Add a model key whenever you like — or skip it and use local Ollama.

```powershell
# or manually, with Node.js 24+
npm install
npm start
```

> Preview every installer step without touching your machine: `powershell -File install.ps1 -DryRun`

---

## How the safety model works

Every task follows the same verifiable path:
**intent → plan → risk, policy, cost & data-class check → approval → action → evidence → verification → learning → rollback.**

- **Tiers, not a single switch.** Reading is free; writing needs standing or one-off approval; sending, installing and system changes need an exact per-action OK; card numbers, live trading and disabling security software are never allowed.
- **Prompt-injection shield and secret redaction** run before anything reaches a model or your memory.
- **Fail-closed.** If Mergen cannot classify an action, it does not run it.
- Details: [docs/SECURITY-MODEL.md](docs/SECURITY-MODEL.md) · responsible disclosure: [SECURITY.md](SECURITY.md).

<details>
<summary><b>Architecture</b></summary>

```mermaid
flowchart TB
  subgraph UI["User Surfaces"]
    HUD["HUD Command Center (12-lang lazy i18n)"]
    BIZ["Business Hub Pro (Multi-Tenant B2B)"]
    NIXY["Nixy Desktop Notch (Live Whisper & Shortcuts)"]
    MOB["Mobile PWA (Tailscale / Local)"]
  end

  subgraph CORE["Mergen OS Core (Node.js 24 + node:sqlite)"]
    AGENT["Orchestrator & Specialist Crew"]
    MODS["Module Manager (Personal / B2B / Creator / Dev)"]
    SAFE["Safety Plane (Approval Queue · Kill Switch · Secret Redaction)"]
    UMEM["Unified Memory (SQLite FTS5 + sqlite-vec Hybrid RRF)"]
  end

  subgraph SIDECARS["Isolated Python .venv Sidecars (Supervised)"]
    AUDIO["WASAPI Loopback Meeting Capture"]
    NOTCH["Nixy WebView2 Overlay"]
    VOICE["Local Wake Word, STT & TTS"]
  end

  UI --> AGENT
  UI --> MODS
  AGENT --> SAFE
  AGENT <--> UMEM
  BIZ <--> UMEM
  NIXY <--> UMEM
  CORE <--> SIDECARS
```

- **Unified Local Memory (`FTS5 + sqlite-vec`)** indexes meeting transcripts, B2B accounts, CRM activities, goals and chat summaries into one hybrid Reciprocal Rank Fusion search.
- **Isolated sidecar supervisor** resolves the `.venv` Python, restarts crashed sidecars (max 3) and exposes health at `GET /api/system/sidecars`.
- **Per-language lazy i18n packs** cut the initial i18n payload by 97%+ (760 KB → ~15 KB).
- **Local encrypted vault** (`scrypt + AES-256-GCM`) and an opt-in OpenAI-compatible endpoint (`/v1/chat/completions`).

</details>

---

## Tests

```bash
npm test
```

2,380+ tests run in isolated `MERGEN_TEST_MODE=1` with a temporary database and mocked network. Real accounts, external APIs, publishing and system settings are never touched.

## Documentation

- [docs/INSTALL.md](docs/INSTALL.md) — installation & troubleshooting
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — system architecture
- [docs/SECURITY-MODEL.md](docs/SECURITY-MODEL.md) — security & approval model
- [docs/LLM-PROVIDERS.md](docs/LLM-PROVIDERS.md) — multi-provider LLM policy
- [docs/OPENAI-COMPAT.md](docs/OPENAI-COMPAT.md) — OpenAI-compatible local API
- [CONTRIBUTING.md](CONTRIBUTING.md) · [SECURITY.md](SECURITY.md)

## Contributing

Good first areas: new [skills](docs/SKILL-DEVELOPMENT-GUIDE.md), translations, and Linux/macOS support for the core (the sidecars are Windows-only today). Bug reports with steps are very welcome.

## License

Mergen OS is dual-licensed: **AGPL-3.0** for everyone ([LICENSE](LICENSE)) and a **commercial license** for organizations that want to use it without AGPL obligations ([COMMERCIAL-LICENSE.md](COMMERCIAL-LICENSE.md)). Details: [NOTICE](NOTICE). Contributions are accepted under the [Contributor License Agreement](CLA.md).
