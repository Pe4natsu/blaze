// VS Code opens terminals with a lowercase drive letter on Windows (e:\), which makes Vitest load
// twice and fail with "failed to find the runner". Starting it with an uppercase one avoids that.
import { spawnSync } from 'node:child_process'
import { resolve } from 'node:path'

const cwd = process.cwd().replace(/^[a-z]:/, (drive) => drive.toUpperCase())
const vitest = resolve(cwd, 'node_modules/vitest/vitest.mjs')
const { status } = spawnSync(process.execPath, [vitest, ...process.argv.slice(2)], {
  cwd,
  stdio: 'inherit',
})
process.exit(status ?? 1)
