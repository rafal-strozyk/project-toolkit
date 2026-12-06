import type { Page } from '@playwright/test'
import { Buffer } from 'node:buffer'

// Compare screenshots by exact RGB channel values.
// A separate page keeps image decoding/diff canvases out of the application.
export async function compareImages(page: Page, expected: Buffer, actual: Buffer) {
  const result = await page.evaluate(async ({ expected, actual }) => {
    async function decode(base64: string) {
      const image = new Image()
      image.src = `data:image/png;base64,${base64}`
      await image.decode()
      const canvas = document.createElement('canvas')
      canvas.width = image.naturalWidth
      canvas.height = image.naturalHeight
      const context = canvas.getContext('2d')
      if (!context) {
        throw new Error('Canvas 2D is unavailable')
      }
      context.drawImage(image, 0, 0)
      return context.getImageData(0, 0, canvas.width, canvas.height)
    }
    const reference = await decode(expected)
    const current = await decode(actual)
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(reference.width, current.width)
    canvas.height = Math.max(reference.height, current.height)
    const context = canvas.getContext('2d')
    if (!context) {
      throw new Error('Canvas 2D is unavailable')
    }
    const diff = context.createImageData(canvas.width, canvas.height)
    let changedPixels = 0
    for (let y = 0; y < canvas.height; y++) {
      for (let x = 0; x < canvas.width; x++) {
        const referenceOffset = (y * reference.width + x) * 4
        const currentOffset = (y * current.width + x) * 4
        const equal = x < reference.width && x < current.width && y < reference.height && y < current.height
          && [0, 1, 2].every((channel) => reference.data[referenceOffset + channel] === current.data[currentOffset + channel])
        if (!equal) {
          changedPixels++
        }
        const offset = (y * canvas.width + x) * 4
        diff.data[offset] = 255
        diff.data[offset + 1] = equal ? 255 : 0
        diff.data[offset + 2] = equal ? 255 : 120
        diff.data[offset + 3] = 255
      }
    }
    context.putImageData(diff, 0, 0)
    return {
      referenceSize: [reference.width, reference.height],
      currentSize: [current.width, current.height],
      changedPixels,
      comparedPixels: canvas.width * canvas.height,
      diff: canvas.toDataURL('image/png').split(',')[1],
    }
  }, {
    expected: expected.toString('base64'),
    actual: actual.toString('base64'),
  })
  const { diff, ...counts } = result
  if (!diff) {
    throw new Error('Image diff encoding failed')
  }
  return {
    ...counts,
    diff: Buffer.from(diff, 'base64'),
  }
}
