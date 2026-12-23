import { App } from '@capacitor/app'
import { Browser } from '@capacitor/browser'
import { Capacitor } from '@capacitor/core'

import { fetchJson } from '@/api/http'

const LATEST_RELEASE_URL = 'https://api.github.com/repos/sim20dim77/wabi-desk/releases/latest'

interface LatestRelease {
  version: string
  apkUrl: string
}

export function isNewerVersion(candidate: string, current: string): boolean {
  const next = candidate.split('.').map(Number)
  const prev = current.split('.').map(Number)

  for (let i = 0; i < Math.max(next.length, prev.length); i++) {
    const diff = (next[i] ?? 0) - (prev[i] ?? 0)
    if (diff !== 0) return diff > 0
  }

  return false
}

function isApkAsset(asset: unknown): asset is { name: string; browser_download_url: string } {
  if (!asset || typeof asset !== 'object') return false

  const { name, browser_download_url: url } = asset as Record<string, unknown>
  return typeof name === 'string' && name.endsWith('.apk') && typeof url === 'string'
}

function parseLatestRelease(data: unknown): LatestRelease | null {
  if (!data || typeof data !== 'object') return null

  const { tag_name: tag, assets } = data as Record<string, unknown>
  if (typeof tag !== 'string' || !Array.isArray(assets)) return null

  const apk = assets.find(isApkAsset)
  if (!apk) return null

  return { version: tag.replace(/^v/, ''), apkUrl: apk.browser_download_url }
}

export async function checkForAndroidUpdate(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return

  try {
    const [info, release] = await Promise.all([
      App.getInfo(),
      fetchJson(LATEST_RELEASE_URL).then(parseLatestRelease),
    ])

    if (!release || !isNewerVersion(release.version, info.version)) return

    const approved = window.confirm(
      `Доступна версия ${release.version} (установлена ${info.version}). Скачать обновление?`,
    )
    if (approved) await Browser.open({ url: release.apkUrl })
  } catch {
    // Ошибка проверки обновлений не должна мешать работе приложения
  }
}
