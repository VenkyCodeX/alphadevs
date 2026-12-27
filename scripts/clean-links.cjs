// Vercel serves these static files from the build checkout. Keep source
// filenames intact while emitting clean internal URLs, including in JS and XML.
const fs = require('node:fs')
const path = require('node:path')
const root = path.resolve(__dirname, '..')

function cleanLinks(source) {
  return source.replace(
    /(["'\x60>])((?:https?:\/\/(?:www\.)?alphadevs\.in\/|\/|(?:\.\.?\/)*)(?:[\w-]+\/)*[\w-]+)\.html(?=["'\x60?#<])/gi,
    (_, delimiter, route) => {
      const clean = route.replace(/(^|\/)index$/, '$1')
      return delimiter + (clean || './')
    }
  )
}

function build(dir) {
  for (const entry of fs.readdirSync(dir, {withFileTypes: true})) {
    if (entry.name.startsWith('.') || entry.isSymbolicLink()) continue
    const target = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      if (!['api', 'node_modules', 'scripts', 'tests', 'vendor'].includes(entry.name)) build(target)
    } else if (entry.isFile() && /\.(?:html|js|xml)$/i.test(entry.name)) {
      const original = fs.readFileSync(target, 'utf8')
      const output = cleanLinks(original)
      if (output !== original) fs.writeFileSync(target, output)
    }
  }
}

if (require.main === module) {
  if (!process.env.VERCEL) throw new Error('Run only in a disposable Vercel build checkout')
  build(root)
}
module.exports = {cleanLinks, build}
