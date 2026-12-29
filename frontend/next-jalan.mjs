// Folder aslinya D:\Python (P besar). Kalau dibuka lewat d:\python, Next memuat React dobel dan build gagal.
// Jadi alamat foldernya disamakan dulu dengan ejaan aslinya, baru Next dijalankan.
import { realpathSync } from 'node:fs'
import { spawn } from 'node:child_process'

const cwd = realpathSync.native(process.cwd())
spawn(process.execPath, ['node_modules/next/dist/bin/next', ...process.argv.slice(2)], { cwd, stdio: 'inherit' })
  .on('exit', kode => process.exit(kode ?? 1))
