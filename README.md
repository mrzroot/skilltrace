<p align="center"><a href="https://mrzroot.github.io/showcase/skilltrace/"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/mrz-banner-dark.svg"><img src=".github/assets/mrz-banner-light.svg" alt="skilltrace (اسکیل‌تریس): Agent instructions & skills linter" width="100%"></picture></a></p>

<p align="center">
  <a href="https://github.com/mrzroot/skilltrace/releases"><img alt="Latest release" src="https://img.shields.io/github/v/release/mrzroot/skilltrace?style=flat-square"></a>
  <a href="LICENSE"><img alt="License" src="https://img.shields.io/github/license/mrzroot/skilltrace?style=flat-square"></a>
  <img alt="Node 18+ ESM" src="https://img.shields.io/badge/node-18%2B%20ESM-d97706?style=flat-square">
  <img alt="No dependencies" src="https://img.shields.io/badge/dependencies-none-brightgreen?style=flat-square">
  <a href="https://github.com/mrzroot/skilltrace/commits"><img alt="Last commit" src="https://img.shields.io/github/last-commit/mrzroot/skilltrace?style=flat-square"></a>
</p>

<p align="center"><a href="https://mrzroot.github.io/skilltrace/">Website</a> · <a href="README.fa.md">فارسی</a> · <a href="CHANGELOG.md">Changelog</a> · <a href="LICENSE">License</a></p>

# skilltrace

> **Static linter, contradiction detector, permission/secret auditor, and token-budget profiler for `CLAUDE.md`, `AGENTS.md`, `GEMINI.md`, `.cursor/rules`, and `SKILL.md`.**

Multi-tool repos accumulate contradictory instructions (`use npm` in `CLAUDE.md`, `use pnpm` in `AGENTS.md`), bloated context rules, unsafe bypass flags, and leaked secrets. `skilltrace` audits your instruction files offline in CI.

## Install & Usage

```bash
npm i -g github:mrzroot/skilltrace
skilltrace scan . --max-tokens 6000 --strict --json
skilltrace budget .
```

- **Zero runtime dependencies** (Node.js 18+ ESM + `.d.ts` included)
- **Live Demo:** https://mrzroot.github.io/skilltrace/
- **License:** MIT
