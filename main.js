const { app } = require('electron')
const { spawn } = require('child_process')
const { appendFileSync, readFileSync } = require('fs')
const log = m => appendFileSync(process.env.RELAUNCH_LOG, m + '\n')
app.commandLine.appendSwitch('no-sandbox')
const second = process.argv.includes('--migrate')
const nnp = /NoNewPrivs:\s*(\d)/.exec(readFileSync('/proc/self/status', 'utf8'))[1]
log(`${second ? 'SECOND' : 'FIRST'} execPath=${process.execPath} args=${process.argv.slice(1).join(' ')} noNewPrivs=${nnp}`)
if (!app.requestSingleInstanceLock()) { log('LOCKED'); app.quit() } else app.whenReady().then(() => {
  log('READY')
  if (second) return app.exit(0)
  const args = ['--migrate', '/data/new folder']
  const mode = process.env.MODE
  if (mode === 'plain') app.relaunch({ args })
  if (mode === 'execpath') app.relaunch({ args, execPath: process.env.APPIMAGE })
  if (mode === 'extract') app.relaunch({ args: ['--appimage-extract-and-run', ...args], execPath: process.env.APPIMAGE })
  if (mode === 'spawn') spawn(process.env.APPIMAGE, args, { detached: true, stdio: 'ignore' }).unref()
  if (mode === 'spawn-release') { app.releaseSingleInstanceLock(); spawn(process.env.APPIMAGE, args, { detached: true, stdio: 'ignore' }).unref() }
  app.exit(0)
})
