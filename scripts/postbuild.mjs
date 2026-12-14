import { readdirSync, readFileSync, statSync } from 'node:fs'
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'

import { notFoundSeo } from '../src/shared/site-routes.mjs'
import { readNewsEntries } from './news-entries.mjs'
import { getSitemapRoutes } from './site-routes.mjs'
import { renderSitemap } from './sitemap-xml.mjs'
import { renderRouteHtml } from './static-html.mjs'

const distDirectory = path.resolve('dist')
const heroOriginalExtensions = new Set(['.jpg', '.jpeg', '.png', '.webp'])
const verifiedAssetExtensions = new Set(['.html', '.css', '.js'])

/** @param {string} directory */
async function pruneHeroOriginals(directory) {
  const distHeroDirectory = path.join(directory, 'assets/img/hero')
  let removedCount = 0

  try {
    const entries = await readdir(distHeroDirectory, { withFileTypes: true })

    await Promise.all(
      entries.map(async (entry) => {
        if (!entry.isFile() || !heroOriginalExtensions.has(path.extname(entry.name).toLowerCase())) {
          return
        }

        await rm(path.join(distHeroDirectory, entry.name))
        removedCount += 1
      })
    )
  } catch (error) {
    if (!(error instanceof Error && 'code' in error && error.code === 'ENOENT')) {
      throw error
    }
  }

  console.log(`Pruned ${removedCount} original hero images from dist.`)
}

/**
 * @param {string} directory
 * @param {Awaited<ReturnType<typeof getSitemapRoutes>>} routes
 */
async function createStaticPages(directory, routes) {
  const indexFile = path.join(directory, 'index.html')
  const source = await readFile(indexFile, 'utf-8')

  for (const route of routes) {
    const routeHtml = renderRouteHtml(source, route)

    if (route.path === '/') {
      await writeFile(indexFile, routeHtml)
      continue
    }

    const routeDirectory = path.join(directory, route.path.replace(/^\//, ''))
    await mkdir(routeDirectory, { recursive: true })
    await writeFile(path.join(routeDirectory, 'index.html'), routeHtml)
  }

  await writeFile(
    path.join(directory, '404.html'),
    renderRouteHtml(source, notFoundSeo, { notFound: true })
  )

  console.log(`Created route-specific HTML for ${routes.length} routes and dist/404.html.`)
}

/**
 * @param {string} directory
 * @param {Awaited<ReturnType<typeof getSitemapRoutes>>} routes
 */
async function createSitemap(directory, routes) {
  await mkdir(directory, { recursive: true })
  await writeFile(path.join(directory, 'sitemap.xml'), renderSitemap(routes))
  console.log(`Created dist/sitemap.xml with ${routes.length} URLs.`)
}

/**
 * @param {string} directory
 * @returns {string[]}
 */
function listFiles(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const entryPath = path.join(directory, entry.name)

    return entry.isDirectory() ? listFiles(entryPath) : [entryPath]
  })
}

/** @param {string} target */
function isFile(target) {
  try {
    return statSync(target).isFile()
  } catch {
    return false
  }
}

/**
 * @param {string} file
 * @returns {string[]}
 */
function collectReferences(file) {
  const source = readFileSync(file, 'utf-8')
  const groups = [
    ...[...source.matchAll(/\s(?:src|href)\s*=\s*["']([^"']+)["']/g)].map((match) => match[1]),
    ...[...source.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)].map((match) => match[1]),
    ...[...source.matchAll(/["'`](\/[A-Za-z0-9._\-/]*[A-Za-z0-9])["'`]/g)].map((match) => match[1])
  ]

  return groups.filter((value) => typeof value === 'string')
}

/** @param {string} raw */
function toLocalTarget(raw) {
  const value = raw.trim()

  if (!value || value.startsWith('#') || value.startsWith('//') || /^[a-z][a-z0-9+\-.]*:/i.test(value)) {
    return null
  }

  const withoutQuery = value.split(/[?#]/)[0]

  if (withoutQuery === '/' || !withoutQuery.startsWith('/')) {
    return null
  }

  return withoutQuery
}

/**
 * @param {string} directory
 * @param {string} target
 */
function existsAsArtifact(directory, target) {
  const absolute = path.resolve(directory, `.${target}`)

  if (absolute !== directory && !absolute.startsWith(directory + path.sep)) {
    return true
  }

  return isFile(absolute) || isFile(path.join(absolute, 'index.html'))
}

/**
 * 构建期校验产物中引用的本地路径与静态路由文件，避免边缘回退掩盖断链。
 * @param {string} directory
 * @param {Awaited<ReturnType<typeof getSitemapRoutes>>} routes
 */
function verifyDistAssets(directory, routes) {
  const missing = new Set()
  let scannedFiles = 0

  for (const file of listFiles(directory)) {
    if (!verifiedAssetExtensions.has(path.extname(file))) {
      continue
    }

    scannedFiles += 1

    for (const raw of collectReferences(file)) {
      const target = toLocalTarget(raw)

      if (target === null || existsAsArtifact(directory, target)) {
        continue
      }

      missing.add(`${path.relative(directory, file)} -> ${target}`)
    }
  }

  if (missing.size > 0) {
    throw new Error(
      `Built pages reference ${missing.size} missing local asset(s):\n` +
        [...missing].sort().map((entry) => `  - ${entry}`).join('\n')
    )
  }

  const routeFiles = routes.map((route) =>
    route.path === '/' ? 'index.html' : path.join(route.path.replace(/^\//, ''), 'index.html')
  )
  const missingRouteFiles = [...routeFiles, '404.html'].filter(
    (relative) => !isFile(path.join(directory, relative))
  )

  if (missingRouteFiles.length > 0) {
    throw new Error(
      `Sitemap routes without a static file in dist:\n` +
        missingRouteFiles.map((relative) => `  - ${relative}`).join('\n')
    )
  }

  console.log(
    `Verified local asset references across ${scannedFiles} built files and ${routeFiles.length + 1} static route files.`
  )
}

const routes = await getSitemapRoutes(await readNewsEntries())

await pruneHeroOriginals(distDirectory)
await createStaticPages(distDirectory, routes)
await createSitemap(distDirectory, routes)
verifyDistAssets(distDirectory, routes)
