import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import sharp from 'sharp'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(__dirname, '..')
const sourceDirectory = path.join(projectRoot, 'public/assets/img/hero')
const outputDirectory = path.join(projectRoot, 'public/assets/img/hero/optimized')
const manifestPath = path.join(projectRoot, 'src/content/hero-images.json')
const targetWidths = [960, 1440, 1920]
const supportedExtensions = new Set(['.jpg', '.jpeg', '.png', '.webp'])
/** @type {(string | { name: string })[]} */
const heroManifest = JSON.parse(await readFile(manifestPath, 'utf-8'))
const heroImageNames = heroManifest.map((entry) => (typeof entry === 'string' ? entry : entry.name))
const heroImageNameSet = new Set(heroImageNames)

await rm(outputDirectory, { force: true, recursive: true })
await mkdir(outputDirectory, { recursive: true })

const files = (await readdir(sourceDirectory))
  .filter((file) => {
    const basename = path.basename(file, path.extname(file))

    return supportedExtensions.has(path.extname(file).toLowerCase()) && heroImageNameSet.has(basename)
  })
  .sort()

/** @type {{ name: string, widths: number[] }[]} */
const optimizedEntries = await Promise.all(
  files.map(async (file) => {
    const inputPath = path.join(sourceDirectory, file)
    const basename = path.basename(file, path.extname(file))
    const metadata = await sharp(inputPath).metadata()
    const sourceWidth = metadata.width ?? targetWidths.at(-1) ?? 1920
    const widths = [...new Set(targetWidths.map((width) => Math.min(width, sourceWidth)))]
      .sort((left, right) => left - right)

    await Promise.all(
      widths.map((width) => {
        const outputPath = path.join(outputDirectory, `${basename}-${width}.webp`)

        return sharp(inputPath)
          .resize({ width, withoutEnlargement: true })
          .webp({ effort: 5, quality: 78 })
          .toFile(outputPath)
      })
    )

    return { name: basename, widths }
  })
)

const orderedManifest = heroImageNames
  .map((name) => optimizedEntries.find((entry) => entry.name === name))
  .filter((entry) => entry !== undefined)

await writeFile(manifestPath, `${JSON.stringify(orderedManifest, null, 2)}\n`, 'utf-8')

console.log(`Optimized ${files.length} hero images into ${path.relative(projectRoot, outputDirectory)}`)
