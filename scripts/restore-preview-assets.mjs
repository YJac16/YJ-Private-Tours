// Restores binary preview assets (portal icons and optimised photos) that were
// committed as base64 text parts because the push path only accepts text.
// If the real files are already present, this does nothing.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const marker = join(root, 'client/public/icons/client-192.png')
if (existsSync(marker)) {
  console.log('preview assets already present')
  process.exit(0)
}
const dir = join(root, 'scripts/preview-assets')
const parts = readdirSync(dir).filter((f) => f.startsWith('assets.b64.')).sort()
if (!parts.length) {
  console.error('preview asset parts missing')
  process.exit(1)
}
const b64 = parts.map((f) => readFileSync(join(dir, f), 'utf8')).join('').replace(/\s+/g, '')
const gz = Buffer.from(b64, 'base64')
const sha = createHash('sha256').update(gz).digest('hex')
if (sha !== '9ee763b904d283bd4a27b6903b7d29d9fc3296fee6ecb635f808d0d8f97aea57') {
  console.error('preview asset checksum mismatch', sha)
  process.exit(1)
}
const tarPath = join(root, '.preview-assets.tar.gz')
writeFileSync(tarPath, gz)
execFileSync('tar', ['-xzf', tarPath, '-C', root], { stdio: 'inherit' })
console.log('preview assets restored', parts.length, 'parts')
