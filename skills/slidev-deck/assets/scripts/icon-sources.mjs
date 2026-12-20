// Pure helpers for scripts/icons.mjs: where each provider publishes its official icons and how a stem maps to a file.
// Official pages (re-check the terms before each event):
//   aws   https://aws.amazon.com/architecture/icons/                      (quarterly zip, URL carries the release date)
//   azure https://learn.microsoft.com/en-us/azure/architecture/icons/     (zip URL carries a version)
//   gcp   https://cloud.google.com/icons                                  (stable zip, core products only)
export const SOURCES = {
  aws: { page: 'https://aws.amazon.com/architecture/icons/', zip: /https:\/\/[^"'\s]+Icon-package[^"'\s]*\.zip/ },
  azure: { page: 'https://learn.microsoft.com/en-us/azure/architecture/icons/', zip: /https:\/\/[^"'\s]+Azure_Public_Service_Icons[^"'\s]*\.zip/ },
  gcp: { url: 'https://services.google.com/fh/files/misc/core-products-icons.zip' },
}

export function findZipUrl(provider, html) {
  const s = SOURCES[provider]
  if (!s) throw new Error(`unknown provider "${provider}" (aws, azure, gcp)`)
  if (s.url) return s.url
  const m = html.match(s.zip)
  if (!m) throw new Error(`no icon zip link found on ${s.page}; download it by hand and pass --from <dir>`)
  return m[0]
}

const base = p => p.split('/').pop()
const norm = s => s.toLowerCase().replace(/[^a-z0-9]/g, '')

// files: package-relative paths. Returns the path of the icon for `stem`, or undefined.
export function matchIcon(provider, stem, files) {
  const svgs = files.filter(f => f.endsWith('.svg'))
  if (provider === 'aws') {
    for (const name of [`${stem}.svg`, `Arch_${stem}_48.svg`, `${stem}_32.svg`]) {
      const hit = svgs.find(f => base(f) === name)
      if (hit) return hit
    }
    return undefined
  }
  if (provider === 'azure') {
    const re = new RegExp(`^\\d+-icon-service-${stem.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\.svg$`, 'i')
    return svgs.filter(f => re.test(base(f))).sort()[0]
  }
  if (provider === 'gcp') {
    const inProduct = svgs.filter(f => f.split('/').some(d => norm(d) === norm(stem)))
    return inProduct.find(f => /color/i.test(base(f))) ?? inProduct[0]
  }
  throw new Error(`unknown provider "${provider}" (aws, azure, gcp)`)
}
