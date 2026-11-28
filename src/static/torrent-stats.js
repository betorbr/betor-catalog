document.addEventListener('DOMContentLoaded', () => {
  const elements = document.querySelectorAll('[data-torrent-stats]')
  console.log('[TorrentStats] Found elements with data-torrent-stats:', elements.length)

  function parseTorrentStatsTarget (target) {
    if (!target) return { infoHash: '', trackers: [] }

    if (target.startsWith('magnet:') || target.includes('xt=') || target.includes('btih:')) {
      let infoHash = ''
      const trackers = []

      const hashMatch = target.match(/btih:([a-fA-F0-9]{40}|[a-zA-Z2-7]{32})/i) || target.match(/xt=urn:btih:([^&]+)/i)
      if (hashMatch) {
        const rawHash = hashMatch[1].trim()
        const cleanHash = rawHash.match(/([a-fA-F0-9]{40}|[a-zA-Z2-7]{32})/i)
        infoHash = cleanHash ? cleanHash[1].toLowerCase() : rawHash.toLowerCase()
      }

      const queryPart = target.includes('?') ? target.split('?')[1] : target
      const urlParams = new URLSearchParams(queryPart)
      const trParams = urlParams.getAll('tr')
      trParams.forEach(tr => {
        if (tr) {
          try {
            trackers.push(decodeURIComponent(tr))
          } catch (e) {
            trackers.push(tr)
          }
        }
      })

      return { infoHash, trackers }
    } else {
      const cleanMatch = target.match(/([a-fA-F0-9]{40}|[a-zA-Z2-7]{32})/i)
      const infoHash = cleanMatch ? cleanMatch[1].toLowerCase() : target.toLowerCase()
      return { infoHash, trackers: [] }
    }
  }

  async function processElement (el) {
    const rawTarget = el.getAttribute('data-torrent-stats')
    if (!rawTarget) {
      console.log('[TorrentStats] Skipping element without data-torrent-stats value')
      return
    }

    const { infoHash, trackers } = parseTorrentStatsTarget(rawTarget)
    if (!infoHash) {
      console.log('[TorrentStats] Could not extract info hash from target:', rawTarget)
      return
    }

    const highSeedsEl = el.querySelector('[data-torrent-stats-high-seeds]') || el.closest('.item')?.querySelector('[data-torrent-stats-high-seeds]')
    const highPeersEl = el.querySelector('[data-torrent-stats-high-peers]') || el.closest('.item')?.querySelector('[data-torrent-stats-high-peers]')

    if (!highSeedsEl && !highPeersEl) {
      console.log('[TorrentStats] No seed/peer target elements found for hash:', infoHash)
    }

    const apiUrl = new URL(`https://torrent-stats.dgls.me/torrents/${infoHash}`)
    trackers.forEach(tracker => {
      apiUrl.searchParams.append('trackers', tracker)
    })

    console.log('[TorrentStats] Fetching stats for hash:', infoHash, 'with trackers count:', trackers.length, 'URL:', apiUrl.toString())

    let success = false

    try {
      const response = await fetch(apiUrl.toString())
      console.log('[TorrentStats] Response status for hash', infoHash, ':', response.status)
      if (!response.ok) {
        console.warn('[TorrentStats] Non-ok response for hash:', infoHash, response.status)
        return
      }

      const data = await response.json()
      console.log('[TorrentStats] Received data for hash:', infoHash, data)

      success = true

      if (data && Array.isArray(data.tracker_stats)) {
        let maxSeeds = 0
        let maxPeers = 0

        data.tracker_stats.forEach(stat => {
          if (stat.seeds !== null && stat.seeds !== undefined && stat.seeds > maxSeeds) {
            maxSeeds = stat.seeds
          }
          if (stat.peers !== null && stat.peers !== undefined && stat.peers > maxPeers) {
            maxPeers = stat.peers
          }
        })

        console.log('[TorrentStats] Calculated max stats for hash', infoHash, '-> Seeds:', maxSeeds, 'Peers:', maxPeers)

        if (highSeedsEl && maxSeeds > 0) {
          highSeedsEl.textContent = maxSeeds
          console.log('[TorrentStats] Updated high seeds element for hash:', infoHash)
        }
        if (highPeersEl && maxPeers > 0) {
          highPeersEl.textContent = maxPeers
          console.log('[TorrentStats] Updated high peers element for hash:', infoHash)
        }
      } else {
        console.log('[TorrentStats] No valid tracker_stats array found in response for hash:', infoHash)
      }

      if (data && data.download_url != null) {
        const downloadEl = el.querySelector('[data-torrent-stats-download-url-href]') || el.closest('.item')?.querySelector('[data-torrent-stats-download-url-href]')
        if (downloadEl) {
          const targetA = downloadEl.tagName === 'A' ? downloadEl : downloadEl.querySelector('a')
          if (targetA) {
            targetA.setAttribute('href', data.download_url)
          } else {
            downloadEl.setAttribute('href', data.download_url)
          }
          console.log('[TorrentStats] Updated download url href for hash:', infoHash, 'url:', data.download_url)
        }
      }
    } catch (err) {
      console.error('[TorrentStats] Failed to fetch or process torrent stats for hash:', infoHash, err)
    } finally {
      el.classList.add('torrent-stats-done')
      if (success) {
        el.classList.add('torrent-stats-ok')
      } else {
        el.classList.add('torrent-stats-failed')
      }
    }
  }

  (async () => {
    for (const el of elements) {
      await processElement(el)
    }
  })()
})
