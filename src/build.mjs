import {readFileSync, writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
const here = fileURLToPath(new URL('.', import.meta.url))
const js=execFileSync('esbuild',['app.mjs','--bundle','--minify','--target=safari16,chrome108'],{cwd:here,encoding:'utf8',maxBuffer:8*1024*1024})
const template=readFileSync(new URL('viewer.html',import.meta.url),'utf8')
const page=template.replace('/*__BUNDLE__*/',()=>js.replaceAll('</script','<\\/script'))
writeFileSync(new URL('../docs/index.html',import.meta.url),page)
