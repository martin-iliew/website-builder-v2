# website-builder-v2

An AI-powered design workflow plugin for Claude. It interviews you about your project, builds a spec, drives your Figma file, and hands off a ready-to-build React implementation — all without you needing to write any code.

---

## Who is this for?

This is for **designers** who want to use Claude (an AI assistant) to go from a project brief to a Figma file automatically.  
You do **not** need to know how to code. You just need to follow the steps below exactly once, and after that every new project starts with a single command.

---

## Before you start — a note on "the terminal"

The "terminal" (also called the command prompt or console) is a text window where you type short commands.

- **Windows:** Press `Win + R`, type `powershell`, press Enter. Or search for **PowerShell** in the Start menu.
- **Mac:** Press `Cmd + Space`, type `Terminal`, press Enter.

You will see a blinking cursor. Type the commands shown below and press **Enter** after each one.

---

## Step 1 — Install Node.js

Node.js is a program that lets your computer run JavaScript files. The AI plugin needs it.

1. Open [https://nodejs.org](https://nodejs.org) in your browser.
2. Click the big **"LTS"** download button (it says something like "Recommended for most users").
3. Run the downloaded installer and click **Next** through every screen.
4. When it finishes, **close any open terminals** and open a fresh one.
5. Type the following to confirm it worked:

```
node --version
```

You should see something like `v22.0.0`. Any number 18 or higher is fine.

> **Stuck?** If you see `command not found` or `is not recognized`, try closing the terminal and opening a new one. If it still fails, restart your computer and try again.

---

## Step 2 — Install Claude CLI

Claude CLI is the program that lets you talk to Claude from your terminal.

In your terminal, type:

```
npm install -g @anthropic-ai/claude-code
```

This downloads and installs Claude. It may take a minute or two. When it's done, confirm it worked:

```
claude --version
```

You should see a version number like `1.x.x`.

> **What is `npm`?** It was installed automatically when you installed Node.js in Step 1.  
> **First time using Claude?** The first time you run `claude`, it will ask you to log in with your Anthropic account. Follow the prompts in the browser.

---

## Step 3 — Install Git

Git is a program that saves and shares code. You need it to download this plugin and keep it up to date.

- **Windows:** Download from [https://git-scm.com/download/win](https://git-scm.com/download/win) and run the installer. Leave all options at their defaults.
- **Mac:** Run this in the terminal — it will prompt you to install the developer tools if you haven't already:

```
xcode-select --install
```

Confirm it worked:

```
git --version
```

---

## Step 4 — Install Figma Desktop

The plugin talks to Figma through the **Figma Desktop app**. The browser version alone is not enough.

1. Go to [https://www.figma.com/downloads/](https://www.figma.com/downloads/)
2. Download and install **Figma Desktop** for your operating system.
3. Log in with the same Figma account you use in the browser.

---

## Step 5 — Create a folder for your project

1. Create a new empty folder anywhere on your computer. For example, `Desktop/my-project`.
2. Open a terminal **inside that folder**:
   - **Windows:** Open the folder in File Explorer, then click the address bar at the top, type `powershell`, and press Enter.
   - **Mac:** Right-click the folder → "New Terminal at Folder" (or drag the folder into Terminal).

You should now see the terminal with a path ending in your folder name.

---

## Step 6 — Add the plugin marketplace

This tells Claude where to find plugins made by the community (including this one).

In your terminal, run:

```
claude plugin marketplace add martin-iliew/website-builder-v2
```

---

## Step 7 — Install the plugin

Now install the plugin so it is available in every Claude session on your computer:

```
claude plugin install website-builder-v2@website-builder-v2-marketplace
```

After this, the `/designer`, `/design-init-figma`, and `/design-export-figma` commands will be available everywhere.

---

## Step 8 — Start your Claude session

Open a terminal **inside your project folder** (see Step 5), then run:

```
claude --dangerously-skip-permissions
```

> **What does `--dangerously-skip-permissions` do?**  
> It lets Claude create and edit files in your project folder without asking for permission on every single action. This is required for the workflow to run automatically. It only affects files inside the folder where you start Claude — it does not touch anything else on your computer.

You will see a `claude>` prompt. You are now inside a Claude session.

---

## Step 9 — Load the plugin

Inside the Claude session, type:

```
/reload-plugins
```

This tells Claude to pick up the plugin you just installed. You only need to do this once per session.

---

---

## Quick-reference card

Once everything is set up, every new project is just:

| Step | What to do | Command |
|------|------------|---------|
| 1 | Open a terminal in your project folder | — |
| 2 | Start Claude | `claude --dangerously-skip-permissions` |
| 3 | Load the plugin | `/reload-plugins` |

---

## Troubleshooting

### "claude is not recognized as a command"

Close the terminal, open a fresh one, and try again. If it still fails, restart your computer and repeat Step 2.

### "node is not recognized as a command"

Same fix — close and reopen the terminal. If Node.js was just installed, it needs a fresh terminal to appear.

### The plugin commands are not working after /reload-plugins

Close the Claude session and run `claude plugin install website-builder-v2@website-builder-v2-marketplace` again, then restart Claude and type `/reload-plugins`.

### I closed the terminal — what do I do?

Go back to your project folder, open a new terminal there, and run `claude --dangerously-skip-permissions` again. Then type `/designer` to resume where you left off.

---

## Repository structure

```
website-builder-v2/
├── .claude/                   # Local Claude settings for this repo
├── .claude-plugin/            # Plugin manifest files
├── agents/                    # AI agent instruction files
├── commands/                  # Slash commands (/designer, /developer, etc.)
├── docs/                      # Documentation and superpowers
├── scripts/
│   └── init-figma-project.mjs # Figma project initializer
├── templates/
│   ├── content/               # Content brief templates
│   ├── design/                # Figma template contract and sync files
│   └── frameworks/react/      # React app starter template
└── README.md                  # This file
```

---

## License

MIT — see [LICENSE](LICENSE).
