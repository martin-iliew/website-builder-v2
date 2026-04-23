#!/usr/bin/env node

import { mkdir, readFile, writeFile } from "node:fs/promises"
import { spawn } from "node:child_process"
import path from "node:path"
import { fileURLToPath } from "node:url"

export const DEFAULT_TEMPLATE_URL =
  "https://www.figma.com/design/rndiRxeDG69RNBJEEnEffh/Design-system?node-id=0-1&p=f&t=fIluPPmjv3ttu579-0"

export async function main(argv = process.argv.slice(2), runtime = {}) {
  const args = parseArgs(argv)
  const repoRoot = path.resolve(args.repo ?? process.cwd())
  const docsDesignDir = path.join(repoRoot, "docs", "design")
  const figmaSyncPath = path.join(docsDesignDir, "figma-sync.md")
  const figmaMapPath = path.join(docsDesignDir, "figma-map.json")
  const templateFigPath = normalizeOptionalPath(args["template-fig"] ?? "templates/design/source-template.fig")
  const templateUrl = normalizeOptionalString(args["template-url"]) ?? DEFAULT_TEMPLATE_URL
  const projectName = normalizeOptionalString(args["project-name"]) ?? path.basename(repoRoot)
  const projectUrl = normalizeOptionalString(args["project-url"])
  const projectKey = normalizeOptionalString(args["project-key"]) ?? extractFileKey(projectUrl)
  const duplicateUrl = buildDuplicateUrl(templateUrl)
  const initializedAt = runtime.now ?? new Date().toISOString()
  const openDuplicateUrl = toBoolean(args["open-duplicate-url"])
  const openProjectUrl = toBoolean(args["open-project-url"])
  const force = toBoolean(args.force)
  const preferredSource = templateFigPath ? "local_fig" : templateUrl ? "shared_url" : "manual"
  const existingMap = await readExistingJson(figmaMapPath)
  const shouldOpenDuplicateUrl =
    openDuplicateUrl &&
    duplicateUrl &&
    (force || !isDuplicateBootstrapAlreadyPending(existingMap, duplicateUrl))
  const status = buildStatus({
    preferredSource,
    projectName,
    projectUrl,
    projectKey,
    duplicateUrl
  })
  const stdout = runtime.stdout ?? ((text) => process.stdout.write(text))
  const openUrlImpl = runtime.openUrl ?? openUrl

  const nextMap = {
    sourceOfTruth: "docs/design",
    orchestration: {
      owner: "standalone_ai_plugin",
      authority: "spec_first",
      defaultRoute: "figma_first",
      hardApprovalGates: true
    },
    targets: {
      figma: {
        role: "downstream_design_target",
        executionMode: "spec_driven"
      },
      react: {
        role: "downstream_implementation_target",
        executionMode: "approved_design_driven"
      }
    },
    connectToFigma: true,
    initialization: {
      strategy: "duplicate-template",
      preferredSource,
      templateFigPath: templateFigPath ?? "",
      templateUrl: templateUrl ?? "",
      duplicateUrl: duplicateUrl ?? "",
      initializedAt
    },
    status,
    file: {
      name: projectName,
      url: projectUrl ?? existingMap?.file?.url ?? "",
      key: projectKey ?? existingMap?.file?.key ?? "",
      initializedAt
    },
    components: existingMap?.components ?? {},
    sections: existingMap?.sections ?? {},
    pages: existingMap?.pages ?? {}
  }

  await mkdir(docsDesignDir, { recursive: true })
  await writeFile(figmaMapPath, `${JSON.stringify(nextMap, null, 2)}\n`, "utf8")
  await writeFile(
    figmaSyncPath,
    renderSyncContract({
      templateFigPath,
      templateUrl,
      duplicateUrl,
      projectName,
      projectUrl: nextMap.file.url,
      projectKey: nextMap.file.key,
      initializedAt,
      status
    }),
    "utf8"
  )

  if (openDuplicateUrl && duplicateUrl) {
    if (shouldOpenDuplicateUrl) {
      openUrlImpl(duplicateUrl, stdout)
    } else {
      stdout(
        "Skipped reopening duplicate URL because the repo is already waiting on the duplicated file URL. Pass --force true to reopen it.\n"
      )
    }
  }

  if (openProjectUrl && nextMap.file.url) {
    openUrlImpl(nextMap.file.url, stdout)
  }

  const result = {
    repoRoot,
    figmaSyncPath,
    figmaMapPath,
    templateFigPath: templateFigPath ?? "",
    templateUrl: templateUrl ?? "",
    duplicateUrl: duplicateUrl ?? "",
    status,
    projectUrl: nextMap.file.url,
    projectKey: nextMap.file.key
  }

  stdout(`${JSON.stringify(result, null, 2)}\n`)
  return result
}

export function parseArgs(argv) {
  const parsed = {}

  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index]
    if (!token.startsWith("--")) {
      continue
    }

    const trimmed = token.slice(2)
    const [key, inlineValue] = trimmed.split("=", 2)
    if (inlineValue !== undefined) {
      parsed[key] = inlineValue
      continue
    }

    const nextToken = argv[index + 1]
    if (!nextToken || nextToken.startsWith("--")) {
      parsed[key] = "true"
      continue
    }

    parsed[key] = nextToken
    index += 1
  }

  return parsed
}

export function normalizeOptionalString(value) {
  if (!value) {
    return null
  }

  const trimmed = value.trim()
  return trimmed ? trimmed : null
}

export function normalizeOptionalPath(value) {
  const normalized = normalizeOptionalString(value)
  if (!normalized) {
    return null
  }

  return normalized.replace(/\\/g, "/")
}

export function extractFileKey(url) {
  const normalized = normalizeOptionalString(url)
  if (!normalized) {
    return null
  }

  try {
    const parsed = new URL(normalized)
    const parts = parsed.pathname.split("/").filter(Boolean)
    const designIndex = parts.findIndex((part) => part === "design")
    if (designIndex === -1 || !parts[designIndex + 1]) {
      return null
    }

    return parts[designIndex + 1]
  } catch {
    return null
  }
}

export function buildDuplicateUrl(url) {
  const normalized = normalizeOptionalString(url)
  if (!normalized) {
    return null
  }

  try {
    const parsed = new URL(normalized)
    parsed.search = ""
    parsed.hash = ""
    const pathname = parsed.pathname.replace(/\/+$/, "")
    parsed.pathname = pathname.endsWith("/duplicate") ? pathname : `${pathname}/duplicate`
    return parsed.toString()
  } catch {
    return null
  }
}

export function renderSyncContract({
  templateFigPath,
  templateUrl,
  duplicateUrl,
  projectName,
  projectUrl,
  projectKey,
  initializedAt,
  status
}) {
  const lines = [
    "# Figma Sync Contract",
    "",
    "- `workflow_owner`: standalone AI plugin",
    "- `workflow_authority`: spec-first",
    "- `connect_to_figma`: yes",
    "- `docs/design` remains canonical: yes",
    `- Preferred template source: ${templateFigPath ? `\`${templateFigPath}\`` : "not configured"}`,
    `- Shared template URL: ${templateUrl ? `\`${templateUrl}\`` : "not configured"}`,
    `- Duplicate URL: ${duplicateUrl ? `\`${duplicateUrl}\`` : "not configured"}`,
    `- Project file name: ${projectName}`,
    `- Project file URL: ${projectUrl ? `\`${projectUrl}\`` : "pending duplication or import"}`,
    `- Project file key: ${projectKey ? `\`${projectKey}\`` : "pending duplication or import"}`,
    `- Last initialization: ${initializedAt}`,
    `- Initialization status: ${status.state}`,
    `- Rename status: ${status.rename.status}`,
    "",
    "## Rules",
    "- The standalone AI plugin owns orchestration, approvals, and routing.",
    "- Figma is a downstream design target that consumes approved specs and emits sync metadata.",
    "- React is a downstream implementation target and should start only after approved design state.",
    "- Each repo owns its own project-specific Figma file.",
    "- Duplicate or import the full template file to preserve variables, styles, and component relationships.",
    "- `docs/design/` remains the canonical contract until an explicit import step updates it.",
    "- Figma never silently overwrites docs.",
    "",
    "## Init Flow",
    "1. Prefer a bundled `.fig` file so the plugin does not depend on one user's private Figma permissions.",
    "2. If a bundled `.fig` file is unavailable, fall back to a shared template URL that viewers are allowed to duplicate.",
    "3. After the new project file exists, record its URL and key here and in `figma-map.json`.",
    "4. Export and import commands must target the project-specific file, never the shared template.",
    "",
    "## Current Wall",
    status.blockingWall,
    "",
    "## Next Step",
    status.nextAction,
    "",
    "## Rename Notes",
    `- Desired Figma file name: ${projectName}`,
    `- Recommended import filename: ${status.rename.recommendedImportFilename}`,
    `- Rename guidance: ${status.rename.message}`,
    "",
    "## Notes",
    "- Shipping the plugin with `templates/design/source-template.fig` is the most portable option.",
    "- If the plugin only ships a shared Figma URL, that file must keep viewer duplication/export enabled.",
    "- Component, section, and page mappings live in `docs/design/figma-map.json`."
  ]

  return `${lines.join("\n")}\n`
}

export function toBoolean(value) {
  return value === true || value === "true"
}

export async function readExistingJson(filePath) {
  try {
    return JSON.parse(await readFile(filePath, "utf8"))
  } catch {
    return null
  }
}

export function printOpenCommand(url, stdout = (text) => process.stdout.write(text)) {
  const platform = process.platform
  if (platform === "win32") {
    stdout(`Open duplicate URL with: start "" "${url}"\n`)
    return
  }

  if (platform === "darwin") {
    stdout(`Open duplicate URL with: open "${url}"\n`)
    return
  }

  stdout(`Open duplicate URL with: xdg-open "${url}"\n`)
}

export function openUrl(url, stdout = (text) => process.stdout.write(text)) {
  printOpenCommand(url, stdout)

  if (process.platform === "win32") {
    spawn("cmd", ["/c", "start", "", url], {
      detached: true,
      stdio: "ignore"
    }).unref()
    return
  }

  if (process.platform === "darwin") {
    spawn("open", [url], {
      detached: true,
      stdio: "ignore"
    }).unref()
    return
  }

  spawn("xdg-open", [url], {
    detached: true,
    stdio: "ignore"
  }).unref()
}

export function buildStatus({ preferredSource, projectName, projectUrl, projectKey, duplicateUrl }) {
  const hasProjectFile = Boolean(projectUrl || projectKey)
  const recommendedImportFilename = `${slugify(projectName) || "project-figma-file"}.fig`

  if (!hasProjectFile) {
    return {
      state: "awaiting_project_file_url",
      blockingWall:
        "The project-specific Figma file is created in the user's browser or file-browser session, and this script cannot observe the new file URL automatically from that external session.",
      nextAction: duplicateUrl
        ? "Finish the duplication or import in Figma, then rerun this command with --project-url \"<new figma url>\"."
        : "Create or import the project-specific Figma file, then rerun this command with --project-url \"<new figma url>\".",
      rename: {
        status: preferredSource === "local_fig" ? "name_can_come_from_import_filename" : "pending_manual_after_duplicate",
        recommendedImportFilename,
        message:
          preferredSource === "local_fig"
            ? `Copy the bundled template to a local file named ${recommendedImportFilename} before importing it into Figma if you want the imported file name to match the project automatically.`
            : "A duplicated shared Figma file usually keeps a generic name such as 'Copy of ...'. Automatic document renaming is not supported by the current Figma write API in this runtime, so a one-time manual rename in Figma is still required after duplication."
      }
    }
  }

  return {
    state: "configured",
    blockingWall:
      preferredSource === "shared_url"
        ? "The repo is configured, but if the duplicated Figma file still has a generic name, rename it once in Figma. The current Figma write API in this runtime does not support changing the document or file name programmatically."
        : "No blocking wall remains in repo config. If the imported file name already matches the project name, no manual rename is needed.",
    nextAction: "Run the Figma export or import workflow against the recorded project file URL and key in this repo.",
    rename: {
      status:
        preferredSource === "shared_url" ? "manual_rename_may_be_required" : "verify_imported_name_matches_project",
      recommendedImportFilename,
      message:
        preferredSource === "shared_url"
          ? "If the file still says 'Copy of ...', rename it in Figma once. The repo metadata already stores the intended project name."
          : "If you imported a `.fig` file whose filename matched the project, the Figma file name should already be correct. Verify once in Figma."
    }
  }
}

export function slugify(value) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}

export function isDuplicateBootstrapAlreadyPending(existingMap, duplicateUrl) {
  if (!existingMap || !duplicateUrl) {
    return false
  }

  return (
    existingMap.status?.state === "awaiting_project_file_url" &&
    existingMap.initialization?.duplicateUrl === duplicateUrl
  )
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  main().catch((error) => {
    process.stderr.write(`${error instanceof Error ? error.stack : String(error)}\n`)
    process.exitCode = 1
  })
}
