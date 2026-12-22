const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')

// Exercise the same pure colour helpers that the browser module uses.
const source = fs.readFileSync(path.join(__dirname, '..', 'client.js'), 'utf8')
const start = source.indexOf('    function compositeColor(')
const end = source.indexOf('    let colorCanvasCtx =', start)
assert(start >= 0 && end > start, 'colour helpers are present')
const helpers = vm.runInNewContext(`${source.slice(start, end)}\n({ compositeColor, contrastRatio, colorDistance, readableColor, computeControlPalette })`)
const { compositeColor, contrastRatio, colorDistance, readableColor, computeControlPalette } = helpers
assert.deepEqual(Array.from(compositeColor([0, 0, 0, 128], [255, 255, 255])), [127, 127, 127])
assert(Math.abs(contrastRatio([0, 0, 0], [255, 255, 255]) - 21) < 1e-9)

const gold = [190, 143, 54, 255]
const navy = [32, 54, 87, 255]
const white = [255, 255, 255, 255]
for (const background of [[232, 237, 246], [25, 34, 55], [127, 127, 127], [255, 255, 255], [0, 0, 0]]) {
  const hoverTarget = contrastRatio(background, [0, 0, 0]) > 8 ? [0, 0, 0] : [255, 255, 255]
  const hover = background.map((value, i) => Math.round(value * 0.92 + hoverTarget[i] * 0.08))
  for (const surface of [background, hover]) {
    for (const candidates of [[gold, navy], [navy, white], [[255, 255, 255, 16], gold], []]) {
      assert(contrastRatio(readableColor(candidates, surface), surface) >= 4.5, `unreadable on ${surface}`)
    }
  }
}
assert.deepEqual(Array.from(readableColor([gold, navy], [232, 237, 246])), navy.slice(0, 3))

// Verify Maid Atelier light & dark themes produce crisp, distinct hover states and >= 4.5:1 text.
const maidLight = computeControlPalette({
  primary: [0x17, 0x23, 0x47, 255],
  secondary: [0x4d, 0x5d, 0x7f, 255],
  base: [0, 0, 0, 0],
  layer1: [0xf8, 0xfa, 0xff, 0xb8],
  layer2: [0xeb, 0xf0, 0xfa, 0xd6],
  hoverSolid: [0xe2, 0xe8, 0xf5, 255],
  border: [0x47, 0x5b, 0x91, 0x4d],
  backdropHint: [0xdc, 0xe6, 0xf5, 255],
})
assert(contrastRatio(maidLight.primary, maidLight.bg) >= 4.5)
assert(contrastRatio(maidLight.secondary, maidLight.bg) >= 4.5)
assert(contrastRatio(maidLight.hoverPrimary, maidLight.hoverBg) >= 4.5)
assert(contrastRatio(maidLight.hoverSecondary, maidLight.hoverBg) >= 4.5)
assert(colorDistance(maidLight.hoverBg, maidLight.bg) >= 18)

const maidDark = computeControlPalette({
  primary: [0xe7, 0xec, 0xf7, 255],
  secondary: [0xbd, 0xc9, 0xe3, 255],
  base: [0, 0, 0, 0],
  layer1: [0x12, 0x1f, 0x43, 0xe6],
  layer2: [0x18, 0x28, 0x50, 0xeb],
  hoverSolid: [0x29, 0x3f, 0x78, 255],
  border: [0x97, 0xa9, 0xd8, 0x57],
  backdropHint: [0x0a, 0x13, 0x2f, 255],
})
assert(contrastRatio(maidDark.primary, maidDark.bg) >= 4.5)
assert(contrastRatio(maidDark.secondary, maidDark.bg) >= 4.5)
assert(contrastRatio(maidDark.hoverPrimary, maidDark.hoverBg) >= 4.5)
assert(contrastRatio(maidDark.hoverSecondary, maidDark.hoverBg) >= 4.5)
assert(colorDistance(maidDark.hoverBg, maidDark.bg) >= 18)

// Regression check: avoid button class containing "trigger" so skin hero rules
// like Maid Atelier's button[class*=trigger] cannot override text/background.
assert(!source.includes("className: 'cmp_trigger'"), 'model button must not match button[class*=trigger]')
assert(source.includes("className: 'cmp_modelBtn'"), 'model button uses cmp_modelBtn')
console.log('contrast tests passed')
