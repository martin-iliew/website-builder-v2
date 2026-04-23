#!/usr/bin/env node

import path from "node:path"
import { readFile } from "node:fs/promises"

const SUPPORTED_EXTENSIONS = new Set([".html", ".js", ".jsx", ".ts", ".tsx", ".vue", ".mdx"])

const STYLE_ATTRIBUTE_PATTERN =
  /<[^>]*\bstyle\s*=\s*(?:"[^"]*"|'[^']*'|\{[\s\S]*?\})[^>]*>/gms
const CLASS_VAR_PATTERNS = [
  /<[^>]*\bclassName\s*=\s*"[^"]*var\([^"]*"/gms,
  /<[^>]*\bclassName\s*=\s*'[^']*var\([^']*'/gms,
  /<[^>]*\bclassName\s*=\s*\{[\s\S]*?var\([\s\S]*?\}/gms,
  /<[^>]*\bclass\s*=\s*"[^"]*var\([^"]*"/gms,
  /<[^>]*\bclass\s*=\s*'[^']*var\([^']*'/gms,
  /<[^>]*\bclass\s*=\s*\{[\s\S]*?var\([\s\S]*?\}/gms
]

// Matches primitive color tokens with opacity slash syntax in class values.
// Examples: bg-white/20, text-black/50, border-neutral-500/30, bg-brand-400/10
// The slash-number pattern (/\d+) is never valid when semantic tokens should be used.
const PRIMITIVE_SLASH_OPACITY_PATTERN =
  /\b(?:bg|text|border|from|via|to|ring|outline|divide|accent|fill|stroke|shadow|decoration|caret|placeholder)-[\w-]+\/\d+/g

// Matches redundant utility-prefix-in-token-name patterns in class values.
// Examples: border-border-primary, bg-bg-default, text-text-secondary
// The design system theme bridge already namespaces these—so "bg-default" is correct, not "bg-bg-default".
const REDUNDANT_PREFIX_PATTERN =
  /\b(bg)-bg[-\w]*|(text)-text[-\w]*|(border)-border[-\w]*|(ring)-ring[-\w]*|(shadow)-shadow[-\w]*/g

async function main() {
  const payload = await readStdin()
  if (!payload) {
    process.exit(0)
  }

  const filePath = payload?.tool_input?.file_path
  if (!shouldValidateFile(filePath)) {
    process.exit(0)
  }

  let content
  try {
    content = await readFile(filePath, "utf8")
  } catch {
    process.exit(0)
  }

  const violations = findViolations(content)
  if (violations.length === 0) {
    process.exit(0)
  }

  process.stderr.write(formatViolations(filePath, violations))
  process.exit(2)
}

function shouldValidateFile(filePath) {
  if (!filePath) {
    return false
  }

  const normalized = filePath.replace(/\\/g, "/")
  if (!normalized.includes("/app/")) {
    return false
  }

  return SUPPORTED_EXTENSIONS.has(path.extname(normalized))
}

function findViolations(content) {
  const violations = []

  for (const match of findAllMatches(STYLE_ATTRIBUTE_PATTERN, content)) {
      violations.push({
        kind: "style",
        rule: "no-inline-style-attributes",
        message: "Direct style= attributes are not allowed. Use Tailwind utilities in class or className instead.",
        reason:
          "Direct style= attributes are not allowed because they bypass the design-token utility system and make the output harder to normalize.",
        fixSuggestion:
          "Move the styling into semantic Tailwind utilities on class or className. Do not use inline style attributes in generated app markup.",
        line: getLineNumber(content, match.index),
        snippet: collapseWhitespace(match[0])
      })
  }

  for (const pattern of CLASS_VAR_PATTERNS) {
    for (const match of findAllMatches(pattern, content)) {
      violations.push({
        kind: "class-var",
        rule: "no-css-vars-in-class-values",
        message:
          "class or className uses var(...). Use semantic Tailwind token utilities directly, for example bg-primary instead of bg-[var(--bg-primary)].",
        reason:
          "class or className uses var(...), which means the output is bypassing semantic Tailwind token utilities and encoding CSS variables directly in markup.",
        fixSuggestion:
          "Replace the var(...) expression with the matching semantic Tailwind token utility, for example bg-primary, text-secondary, border-subtle, or rounded-sm.",
        line: getLineNumber(content, match.index),
        snippet: collapseWhitespace(match[0])
      })
    }
  }

  for (const match of findAllMatches(PRIMITIVE_SLASH_OPACITY_PATTERN, content)) {
    violations.push({
      kind: "primitive-slash",
      rule: "no-primitive-color-with-opacity",
      message:
        `Primitive color token with opacity slash "${match[0]}" is not allowed. Use a semantic token instead.`,
      reason:
        "Primitive color tokens with slash-opacity syntax (e.g. bg-white/20, text-black/50) bypass the semantic token layer. " +
        "The design system provides semantic alternatives like bg-subtle, bg-muted, text-secondary, text-tertiary, scrim-primary, etc. " +
        "The slash (/) in a class name always indicates a raw primitive—never use it.",
      fixSuggestion:
        "Replace with the closest semantic token utility. For example: " +
        "bg-white/20 → bg-subtle or bg-muted, text-black/50 → text-secondary, border-white/10 → border-subtle. " +
        "Check the design system tokens.css for the full list of semantic tokens available.",
      line: getLineNumber(content, match.index),
      snippet: match[0]
    })
  }

  for (const match of findAllMatches(REDUNDANT_PREFIX_PATTERN, content)) {
    const prefix = match[1] || match[2] || match[3] || match[4] || match[5]
    violations.push({
      kind: "redundant-prefix",
      rule: "no-redundant-utility-prefix",
      message:
        `Redundant utility prefix in "${match[0]}". The Tailwind theme bridge already namespaces these—drop the repeated "${prefix}-" from the token name.`,
      reason:
        "The Tailwind v4 @theme bridge maps semantic CSS variables so that the utility prefix is not repeated. " +
        `For example, the correct class is "${prefix}-primary", not "${match[0]}". ` +
        "Using the doubled form means the token won't resolve to any design system value.",
      fixSuggestion:
        `Remove the redundant "${prefix}-" from the token name. For example: ` +
        "border-border-primary → border-primary, bg-bg-default → bg-default, text-text-secondary → text-secondary.",
      line: getLineNumber(content, match.index),
      snippet: match[0]
    })
  }

  return dedupeViolations(violations)
}

function findAllMatches(pattern, content) {
  return Array.from(content.matchAll(pattern))
}

function dedupeViolations(violations) {
  const seen = new Set()
  return violations.filter((violation) => {
    const key = `${violation.kind}:${violation.line}:${violation.snippet}`
    if (seen.has(key)) {
      return false
    }

    seen.add(key)
    return true
  })
}

function getLineNumber(content, index) {
  return content.slice(0, index).split("\n").length
}

function collapseWhitespace(value) {
  return value.replace(/\s+/g, " ").trim()
}

function formatViolations(filePath, violations) {
  const lines = [
    `Output validation failed for ${filePath}.`,
    "Generated app markup must use semantic Tailwind token classes directly."
  ]

  for (const violation of violations) {
    lines.push(`- line ${violation.line}: ${violation.message}`)
    lines.push(`  ${violation.snippet}`)
  }

  lines.push(
    `HOOK_VALIDATION_JSON:${JSON.stringify(
      {
        filePath,
        summary: "Generated app markup must use semantic Tailwind token classes directly.",
        violations: violations.map((violation) => ({
          rule: violation.rule,
          line: violation.line,
          reason: violation.reason,
          badSnippet: violation.snippet,
          fixSuggestion: violation.fixSuggestion
        }))
      },
      null,
      2
    )}`
  )

  return `${lines.join("\n")}\n`
}

async function readStdin() {
  let input = ""

  for await (const chunk of process.stdin) {
    input += chunk
  }

  if (!input.trim()) {
    return null
  }

  try {
    return JSON.parse(input)
  } catch {
    return null
  }
}

await main()
