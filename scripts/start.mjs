import { spawn } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const serveEntry = path.join(root, 'node_modules', 'serve', 'build', 'main.js')
const port = process.env.PORT || '4173'

const child = spawn(
  process.execPath,
  [serveEntry, '-s', 'dist', '-l', `tcp://0.0.0.0:${port}`],
  { stdio: 'inherit', cwd: root },
)

child.on('exit', (code, signal) => {
  if (signal) process.kill(process.pid, signal)
  process.exit(code ?? 1)
})
