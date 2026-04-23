#!/usr/bin/env node
/**
 * check-setup.mjs
 * Run this before anything else to make sure your computer has everything needed.
 * Usage: node scripts/check-setup.mjs
 */

import { execSync, spawnSync } from "node:child_process"
import { existsSync, mkdirSync, copyFileSync, readdirSync } from "node:fs"
import { join, resolve } from "node:path"
import { homedir, platform } from "node:os"
import { fileURLToPath } from "node:url"
import path from "node:path"

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const REPO_ROOT = resolve(__dirname, "..")

// ─── helpers ────────────────────────────────────────────────────────────────

function run(cmd) {
  try {
    return execSync(cmd, { stdio: "pipe" }).toString().trim()
  } catch {
    return null
  }
}

function ok(msg)   { console.log(`  ✅  ${msg}`) }
function warn(msg) { console.log(`  ⚠️   ${msg}`) }
function fail(msg) { console.log(`  ❌  ${msg}`) }
function info(msg) { console.log(`  ℹ️   ${msg}`) }
function sep()     { console.log("") }

// ─── checks ─────────────────────────────────────────────────────────────────

function checkNode() {
  const version = run("node --version")
  if (!version) {
    fail("Node.js is NOT installed.")
    info("Download and install it from: https://nodejs.org  (choose the LTS version)")
    info("After installing, close this terminal, open a new one, and run this script again.")
    return false
  }

  const major = parseInt(version.replace("v", "").split(".")[0], 10)
  if (major < 18) {
    warn(`Node.js ${version} is installed but version 18 or higher is recommended.`)
    info("Download the latest LTS from: https://nodejs.org")
    return false
  }

  ok(`Node.js ${version} is installed.`)
  return true
}

function checkClaude() {
  const version = run("claude --version")
  if (!version) {
    fail("Claude CLI is NOT installed.")
    info("Install it by running this command in your terminal:")
    info("")
    info("    npm install -g @anthropic-ai/claude-code")
    info("")
    info("After it finishes, run this script again.")
    return false
  }

  ok(`Claude CLI is installed (${version}).`)
  return true
}

function checkGit() {
  const version = run("git --version")
  if (!version) {
    fail("Git is NOT installed.")
    info("Windows: download from https://git-scm.com/download/win")
    info("Mac:     run  xcode-select --install  in your terminal")
    return false
  }
  ok(`Git is installed (${version}).`)
  return true
}

function checkFigmaDesktop() {
  // We can only hint — we cannot programmatically detect Figma Desktop cross-platform reliably.
  info("Figma Desktop: cannot be auto-detected. Make sure it is installed from https://www.figma.com/downloads/")
  info("The Desktop Bridge plugin ('website-builder-v2') must be open inside Figma Desktop during your sessions.")
}

// ─── plugin install ──────────────────────────────────────────────────────────

function installPlugin() {
  const home = homedir()
  const isWin = platform() === "win32"

  // Claude stores global plugins here:
  // Windows: %USERPROFILE%\.claude\
  // Mac/Linux: ~/.claude/
  const globalClaudeDir = join(home, ".claude")
  const pluginsDir = join(globalClaudeDir, "plugins")

  if (!existsSync(pluginsDir)) {
    mkdirSync(pluginsDir, { recursive: true })
    info(`Created ${pluginsDir}`)
  }

  const pluginDestDir = join(pluginsDir, "website-builder-v2")

  if (existsSync(pluginDestDir)) {
    ok(`Plugin already installed at ${pluginDestDir}`)
    return true
  }

  // Copy the plugin files into ~/.claude/plugins/website-builder-v2
  try {
    mkdirSync(pluginDestDir, { recursive: true })

    // Files to copy
    const filesToCopy = [
      [join(REPO_ROOT, ".claude-plugin", "plugin.json"), join(pluginDestDir, "plugin.json")],
      [join(REPO_ROOT, ".claude-plugin", "marketplace.json"), join(pluginDestDir, "marketplace.json")],
    ]

    // Copy command files
    const commandsDir = join(REPO_ROOT, "commands")
    const destCommandsDir = join(pluginDestDir, "commands")
    mkdirSync(destCommandsDir, { recursive: true })

    const commandFiles = readdirSync(commandsDir)
    for (const file of commandFiles) {
      filesToCopy.push([join(commandsDir, file), join(destCommandsDir, file)])
    }

    // Copy agent files
    const agentsDir = join(REPO_ROOT, "agents")
    const destAgentsDir = join(pluginDestDir, "agents")
    mkdirSync(destAgentsDir, { recursive: true })

    const agentFiles = readdirSync(agentsDir)
    for (const file of agentFiles) {
      filesToCopy.push([join(agentsDir, file), join(destAgentsDir, file)])
    }

    for (const [src, dest] of filesToCopy) {
      if (existsSync(src)) {
        copyFileSync(src, dest)
      }
    }

    ok(`Plugin installed to ${pluginDestDir}`)
    return true
  } catch (err) {
    fail(`Could not install plugin: ${err.message}`)
    info("You may need to run this script as Administrator (Windows) or with sudo (Mac).")
    return false
  }
}

// ─── main ────────────────────────────────────────────────────────────────────

console.log("")
console.log("═══════════════════════════════════════════════════════")
console.log("  website-builder-v2  ·  Setup Checker")
console.log("═══════════════════════════════════════════════════════")
sep()

console.log("Checking requirements…")
sep()

const nodeOk   = checkNode()
const claudeOk = checkClaude()
const gitOk    = checkGit()
checkFigmaDesktop()

sep()
console.log("─────────────────────────────────────────────────────")

if (!nodeOk || !claudeOk) {
  fail("Some requirements are missing. Please install them (see above) and run this script again.")
  sep()
  process.exit(1)
}

console.log("Installing the Claude plugin globally…")
sep()
const pluginOk = installPlugin()
sep()

if (pluginOk) {
  console.log("─────────────────────────────────────────────────────")
  ok("Everything is ready!")
  sep()
  console.log("  Next step — start a Claude session in your project folder:")
  sep()
  console.log("  1. Open your project folder in a terminal / File Explorer")
  console.log("  2. Run:")
  console.log("")
  console.log("         claude --dangerously-skip-permissions")
  console.log("")
  console.log("  3. Once inside Claude, type:")
  console.log("")
  console.log("         /designer")
  console.log("")
  console.log("  That's it — the AI will guide you through the rest.")
  sep()
  console.log("  Figma reminder:")
  console.log("  • Open Figma Desktop")
  console.log("  • Make sure the Desktop Bridge plugin is running")
  console.log("  • Log into the same Figma account in both the browser and the app")
  sep()
}
