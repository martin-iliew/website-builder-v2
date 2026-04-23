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
4. In Figma Desktop, go to **Preferences → General** and turn on **"Open links in desktop app"**.

---

## Step 5 — Create a folder for your project

1. Create a new empty folder anywhere on your computer. For example, `Desktop/my-project`.
2. Open a terminal **inside that folder**:
   - **Windows:** Open the folder in File Explorer, then click the address bar at the top, type `powershell`, and press Enter.
   - **Mac:** Right-click the folder → "New Terminal at Folder" (or drag the folder into Terminal).

You should now see the terminal with a path ending in your folder name.

---

## Step 6 — Run the setup checker

The setup checker automatically verifies everything above is installed correctly. If something is missing, it will tell you exactly what to do.

In your project folder terminal, paste this command and press Enter:

```
node -e "import('https://raw.githubusercontent.com/martin-iliew/website-builder-v2/main/scripts/check-setup.mjs')"
```

> **Already cloned the repo?** If you have already downloaded this repo to your computer, run instead:
>
> ```
> node scripts/check-setup.mjs
> ```

The checker will:
- ✅ Confirm Node.js, Claude CLI, and Git are installed
- ✅ Automatically install the plugin into your `~/.claude/plugins/` folder so it works from any folder on your computer
- ❌ Tell you clearly if anything is missing, with the exact fix

---

## Step 7 — Add the plugin to your global Claude folder (manual option)

The setup checker in Step 6 does this automatically. But if you prefer to do it by hand:

1. Find your global Claude config folder:
   - **Windows:** `C:\Users\YOUR_NAME\.claude\` (replace `YOUR_NAME` with your Windows username)
   - **Mac / Linux:** `/Users/YOUR_NAME/.claude/`
2. Inside that folder, create a subfolder called `plugins` if it doesn't exist.
3. Inside `plugins`, create a subfolder called `website-builder-v2`.
4. Clone or copy this repo into that folder:

```
git clone https://github.com/martin-iliew/website-builder-v2 ~/.claude/plugins/website-builder-v2
```

After this, the `/designer`, `/design-init-figma`, and `/design-export-figma` commands are available in every Claude session on your computer.

---

## Step 8 — Open Figma Desktop and enable the Desktop Bridge

Before starting any Claude session, you must run the Desktop Bridge plugin inside Figma Desktop:

1. Open **Figma Desktop**.
2. Open any Figma file (or the template file from Step 10).
3. In the menu bar choose **Plugins → Development → website-builder-v2 Desktop Bridge**.
   - If you don't see it yet, go to **Plugins → Manage plugins** and add it from the plugin directory.
4. Leave that panel open for the entire duration of your Claude session.

> **Why?** The AI uses a live connection to read and write your Figma file. Without the Desktop Bridge running, it cannot see or change anything in Figma.

---

## Step 9 — Start your Claude session

In your project folder terminal, run:

```
claude --dangerously-skip-permissions
```

> **What does `--dangerously-skip-permissions` do?**  
> It lets Claude create and edit files in your project folder without asking for permission on every single action. This is required for the workflow to run automatically. It only affects files inside the folder where you start Claude — it does not touch anything else on your computer.

You will see a `claude>` prompt. You are now inside a Claude session.

---

## Step 10 — Start the design workflow

Inside the Claude session, type:

```
/designer
```

Press Enter. Claude will:

1. Ask you a few questions about your project (what it is, what you want it to look like, etc.)
2. Build a design spec document in your project folder
3. Ask for your approval before doing anything in Figma
4. Once you approve, it will create your Figma file automatically using the design template

---

## Step 11 — Figma: duplicate the template

When Claude asks you to duplicate the Figma template, it will give you a link. Here is what to do:

1. Click the link Claude provides — it opens the Figma template file.
2. In Figma, click the file name at the top → **"Duplicate to your drafts"**.
3. Open the duplicated file. Copy the URL from your browser's address bar.
4. Paste that URL back into Claude when it asks for "the new Figma URL".
5. In Figma, rename the file to your project name: click the file name at the top → type a new name.

> **Log-in reminder:** You must be logged into the **same Figma account** in both the browser and the Figma Desktop app, otherwise links won't open in the desktop app.

---

## Step 12 — Approve and hand off

After the design is done, Claude will ask for your final approval. Once you approve:
- A developer can take the `docs/design/` folder and run `/developer` to get the React implementation.
- Or you can keep iterating on the design by giving feedback in the chat.

---

## Quick-reference card

Once everything is set up, every new project is just:

| Step | What to do | Command |
|------|------------|---------|
| 1 | Open a terminal in your project folder | — |
| 2 | Start Claude | `claude --dangerously-skip-permissions` |
| 3 | Open Figma Desktop + run Desktop Bridge | — |
| 4 | Start the design workflow | `/designer` |

---

## Troubleshooting

### "claude is not recognized as a command"

Close the terminal, open a fresh one, and try again. If it still fails, restart your computer and repeat Step 2.

### "node is not recognized as a command"

Same fix — close and reopen the terminal. If Node.js was just installed, it needs a fresh terminal to appear.

### The Desktop Bridge plugin is not showing in Figma

Make sure you are in **Figma Desktop**, not the browser. In the menu bar: Plugins → Development → look for "website-builder-v2". If it is not there, contact the person who shared this repo.

### Claude says "Figma tooling is unavailable"

The Desktop Bridge plugin is not running. Go to Figma Desktop and open the plugin (Plugins → Development → website-builder-v2 Desktop Bridge), then tell Claude to try again.

### The Figma file opened in the browser instead of the desktop app

In Figma Desktop, go to **Preferences → General → "Open links in desktop app"** and turn it on.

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
│   ├── check-setup.mjs        # ← Run this first to check your system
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
