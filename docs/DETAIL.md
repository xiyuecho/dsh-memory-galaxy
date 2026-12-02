![Memory Galaxy: memories are hollow rings orbiting a theme star — red is open, amber hot, purple scar](preview.svg)

# Memory Galaxy

**Your AI forgets. This plugin makes it remember — and lets you watch it remember.**

```bash
npm i @xiyuecho/dsh-memory-galaxy
```

Enable it in DSH's plugin list, restart once, and a **Memory** tab appears.

---

## What it fixes

| Problem | After |
|---|---|
| Two hours in, it forgot what you decided this morning | Every turn carries your long-term memory index |
| You step on the same rake again | Mistakes become *scars* — they never expire |
| "What did we say about that?" | One `memory_search` instead of scrolling |
| Important things drown in chat history | Important rises, unimportant sinks |

## What makes it different

**Memories here decay. They also get urgent.**

- **Used often** → brighter, bigger
- **Long unused** → fades, then archives (never deleted, always recoverable)
- **Unfinished** → gets brighter the longer it drags, in red
- **Mistakes** → pinned forever, in purple

These are not metaphors — **they are four colors on the star map.** You can see at a glance what you have been thinking about, what you are avoiding, and what you have learned.

Three layouts: **theme** (13 theme stars), **time** (one star per day), **free** (pure force layout, density only).

## Where the data lives

Plain markdown, inside your own workspace. No database, no cloud, no uploads.

```
workspace/
├── memory.md            index (generated)
└── memory/
    ├── entries/         one .md per memory, with frontmatter
    ├── archive/
    └── config.json      half-life and thresholds
```

Edit it in Notepad. Copy the folder to move it. Delete files to remove them.
**Disable the plugin, uninstall it, reinstall the machine — as long as this folder survives, your memory survives.**

A mirror is kept at `~/.dsh/memory-galaxy/`, separated per workspace.

## Six tools

`memory_write` (supports back-dating with `date`), `memory_search`, `memory_read`, `memory_status`, `memory_harvest` (compress past sessions into a transcript the model can distill), `memory_backup`.

## First run

An empty star map is normal — a new workspace has no memories yet. The panel tells you the three steps: go back to the conversation, send **“总结过去记忆”** (summarize past memories), and the stars appear within seconds.

## What it does not do

- **Never deletes** your memories — low scores archive, they do not vanish.
- **Never phones home** — zero network requests.
- **Never decides for you** what matters — the model and you do; the plugin stores, scores, draws.

## Known limits

- Verified on Windows + DSH Desktop only
- Hand-registered plugins do not hot-reload: restart DSH after changing code

---

MIT © 析鱼之声 (xiyuecho)
