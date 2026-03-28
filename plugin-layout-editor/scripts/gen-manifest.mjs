import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const dir = path.join(__dirname, '..', 'public', 'widget_definitions')
const files = fs
  .readdirSync(dir)
  .filter((f) => f.endsWith('.json') && f !== '_index.json')
  .sort()
fs.writeFileSync(path.join(dir, '_index.json'), JSON.stringify({ files }, null, 0) + '\n')
console.log('widget_definitions manifest:', files.length, 'files')
