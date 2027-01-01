import fs from 'node:fs'
import path from 'node:path'
import type MarkdownIt from 'markdown-it'

// Gives every local Markdown image its width and height, read from the file's
// header, so the browser reserves the space before the image arrives (no
// layout shift), and lets every image after the first one load lazily (the
// first is often the largest thing on screen and should not wait). Only PNG and
// WebP are read; anything else, and remote images, are left as they are.

type Size = { width: number, height: number }

const cache = new Map<string, Size | null>()

function readSize(file: string): Size | null {
  if (cache.has(file)) return cache.get(file)!
  let size: Size | null = null
  try {
    const fd = fs.openSync(file, 'r')
    const b = Buffer.alloc(32)
    fs.readSync(fd, b, 0, 32, 0)
    fs.closeSync(fd)
    if (b.readUInt32BE(0) === 0x89504e47) {
      // PNG: IHDR is the first chunk.
      size = { width: b.readUInt32BE(16), height: b.readUInt32BE(20) }
    } else if (b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') {
      const chunk = b.toString('ascii', 12, 16)
      if (chunk === 'VP8 ') {
        size = { width: b.readUInt16LE(26) & 0x3fff, height: b.readUInt16LE(28) & 0x3fff }
      } else if (chunk === 'VP8L') {
        const [b0, b1, b2, b3] = [b[21], b[22], b[23], b[24]]
        size = {
          width: 1 + (((b1 & 0x3f) << 8) | b0),
          height: 1 + (((b3 & 0x0f) << 10) | (b2 << 2) | ((b1 & 0xc0) >> 6)),
        }
      } else if (chunk === 'VP8X') {
        size = { width: 1 + b.readUIntLE(24, 3), height: 1 + b.readUIntLE(27, 3) }
      }
    }
  } catch {
    size = null
  }
  cache.set(file, size)
  return size
}

export function imageSize(md: MarkdownIt, srcDir: string) {
  const render = md.renderer.rules.image!
  md.renderer.rules.image = (tokens, idx, options, env, self) => {
    const token = tokens[idx]
    const src = token.attrGet('src') ?? ''
    if (!/^(https?:)?\/\//.test(src) && !token.attrGet('width')) {
      const clean = decodeURI(src.split(/[?#]/)[0])
      const file = clean.startsWith('/')
        ? path.join(srcDir, 'public', clean)
        : path.resolve(srcDir, path.dirname(env.relativePath ?? ''), clean)
      const size = readSize(file)
      if (size) {
        token.attrSet('width', String(size.width))
        token.attrSet('height', String(size.height))
      }
      if (env.__firstImageSeen) token.attrSet('loading', 'lazy')
      env.__firstImageSeen = true
      token.attrSet('decoding', 'async')
    }
    return render(tokens, idx, options, env, self)
  }
}
