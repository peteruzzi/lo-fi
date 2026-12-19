#!/usr/bin/env node
// Keeps a token map readable by machines. The Markdown map (tokens.*.md) is what the skill loads and
// what people edit; the JSON twin next to it is generated from it, never hand-edited.
//
//   node scripts/check-tokens.mjs                 check every references/tokens.*.md has an identical .json twin
//   node scripts/check-tokens.mjs --write         regenerate the twins from the Markdown
//   node scripts/check-tokens.mjs --file <map.md> check or (with --write) write one map
//
// Also enforces the skill's own rule: SKILL.md names no literal colour, URL or component key.
// No dependencies. Exit 0 when everything agrees, 1 when it does not, 2 on bad usage.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const skill = join(root, 'wireframe-prompts-portable')
const args = process.argv.slice(2)
const write = args.includes('--write')
const fileArg = args.includes('--file') ? args[args.indexOf('--file') + 1] : null
const maps = fileArg
  ? [resolve(fileArg)]
  : readdirSync(join(skill, 'references')).filter((f) => /^tokens\..+\.md$/.test(f)).map((f) => join(skill, 'references', f))
if (!maps.length || (fileArg && !existsSync(maps[0]))) {
  console.error('No token map found. Pass --file <tokens.name.md>.')
  process.exit(2)
}

const strip = (s) => s.replace(/\*\*/g, '').trim()
const code = (s) => s.match(/`([^`]+)`/)?.[1] ?? null
const number = (s) => (/^-?\d+(\.\d+)?$/.test(s) ? Number(s) : s)

// One Markdown row of a table becomes one or more tokens.
function parse(markdown) {
  const out = {}
  let header = []
  for (const line of markdown.split('\n')) {
    if (!line.startsWith('|')) {
      header = []
      continue
    }
    const cells = line.split('|').slice(1, -1).map((c) => c.trim())
    if (cells.every((c) => /^-+$/.test(c))) continue
    if (!header.length) {
      header = cells.map((c) => strip(c).toLowerCase())
      continue
    }
    const key = (code(cells[0]) ?? '').replace(/\*\*/g, '')
    if (!/^[a-z]+(\.[a-z0-9]+)+$/.test(key)) continue
    if (header.includes('fill') && header.includes('text')) {
      // Status ladder: a fill and a text colour per role.
      out[`${key}.fill`] = { $value: code(cells[1]), $type: 'color' }
      out[`${key}.text`] = { $value: code(cells[2]), $type: 'color' }
      continue
    }
    const raw = cells[1] ?? ''
    const bold = raw.match(/^\*\*([^*]+)\*\*\s*(?:[—–-]\s*(.*))?$/)
    const value = code(raw) ?? (bold ? bold[1].trim() : strip(raw))
    const token = {}
    const ramp = value.match(/^(\d+)\s*\/\s*(\d+)$/)
    if (key.startsWith('type.') && ramp) {
      token.$value = { size: Number(ramp[1]), lineHeight: Number(ramp[2]) }
      token.$type = 'typography'
    } else if (/^#[0-9a-fA-F]{6}$/.test(value)) {
      token.$value = value.toLowerCase()
      token.$type = 'color'
    } else if (/^[\d\s,]+$/.test(value) && value.includes(',')) {
      token.$value = value.split(',').map((n) => Number(n.trim()))
      token.$type = 'scale'
    } else {
      token.$value = number(value)
      if (key.startsWith('radius.') || key.startsWith('size.') || key.startsWith('border.width.') || key.startsWith('frame.') && typeof token.$value === 'number') token.$type = 'dimension'
      if (key.startsWith('font.weight.')) token.$type = 'fontWeight'
      if (key === 'font.family') token.$type = 'fontFamily'
    }
    const note = bold ? (bold[2] ?? '').trim() : strip(raw.replace(/`[^`]+`/, '')).replace(/^[—–-]\s*/, '').replace(/^\(|\)$/g, '')
    if ((code(raw) || bold) && note) token.$description = note
    if (header[2] && header[2].startsWith('contrast') && cells[2] && strip(cells[2]) !== '—') token.$contrast = strip(cells[2])
    out[key] = token
  }
  return out
}

const twinOf = (md) => md.replace(/\.md$/, '.json')
const problems = []
for (const mapPath of maps) {
  const generated = {
    $description: `Generated from ${mapPath.split('/').pop()} by scripts/check-tokens.mjs. Edit the Markdown, then run the script with --write. Values in px unless a $type says otherwise; keys never change.`,
    ...parse(readFileSync(mapPath, 'utf8')),
  }
  const text = JSON.stringify(generated, null, 2) + '\n'
  const twin = twinOf(mapPath)
  if (write) {
    writeFileSync(twin, text)
    console.log(`Wrote ${twin.replace(`${root}/`, '')}: ${Object.keys(generated).length - 1} tokens.`)
  } else if (!existsSync(twin)) problems.push(`${twin.replace(`${root}/`, '')} is missing. Run with --write.`)
  else if (readFileSync(twin, 'utf8') !== text) {
    const have = JSON.parse(readFileSync(twin, 'utf8'))
    const diff = [...new Set([...Object.keys(have), ...Object.keys(generated)])].filter((k) => k !== '$description' && JSON.stringify(have[k]) !== JSON.stringify(generated[k]))
    problems.push(`${twin.replace(`${root}/`, '')} does not match its Markdown (${diff.length ? diff.slice(0, 6).join(', ') : 'formatting'}${diff.length > 6 ? ', ...' : ''}). Run with --write.`)
  } else console.log(`${twin.replace(`${root}/`, '')} matches ${mapPath.split('/').pop()}: ${Object.keys(generated).length - 1} tokens.`)
}

// The skill's own rule: nothing system specific in SKILL.md except the line that states the rule.
if (!fileArg) {
  const pattern = /#[0-9a-fA-F]{6}|https?:\/\/|\b[a-z0-9-]+\.com\b|lk-[0-9a-f]{8}/
  const hits = readFileSync(join(skill, 'SKILL.md'), 'utf8').split('\n').map((l, i) => [i + 1, l]).filter(([, l]) => pattern.test(l) && !l.startsWith('grep '))
  if (hits.length) problems.push(`SKILL.md names a literal colour, URL or key (line ${hits.map(([n]) => n).join(', ')}). Move it into a token map.`)
  else console.log('SKILL.md holds no literal colour, URL or component key.')
}

if (problems.length) {
  console.error(problems.join('\n'))
  process.exit(1)
}
