import { state } from './state.js'
import { getSelectedCats, hcMatches } from './hc-categories.js'
import { renderTable } from './table.js'

function hav(a, b, c, d) {
  const R = 6371000, dl = (c - a) * Math.PI / 180, dn = (d - b) * Math.PI / 180
  const x = Math.sin(dl / 2) ** 2 + Math.cos(a * Math.PI / 180) * Math.cos(c * Math.PI / 180) * Math.sin(dn / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x))
}

function nsim(a, b) {
  a = a.toLowerCase().replace(/[^a-z0-9]/g, '')
  b = b.toLowerCase().replace(/[^a-z0-9]/g, '')
  if (a === b) return 1
  if (a.includes(b) || b.includes(a)) return 0.8
  return 0
}

export function compareData() {
  state.compared = []
  const b = state.selectedBbox
  const selectedCats = getSelectedCats()

  const allHC = state.hcData.filter(hc => {
    if (!hc.lat || !hc.lng) return false
    const la = parseFloat(hc.lat), lo = parseFloat(hc.lng)
    if (!b) return true
    return la >= b[0] && la <= b[2] && lo >= b[1] && lo <= b[3]
  })

  const primary = allHC.filter(hc => hcMatches(hc, selectedCats))
  const secondary = allHC.filter(hc => !hcMatches(hc, selectedCats))

  // ── One-to-one primary matching (greedy best-score) ───────────
  const candidates = []
  primary.forEach((hc, hi) => {
    const lat = parseFloat(hc.lat), lng = parseFloat(hc.lng)
    state.osmData.forEach((o, oi) => {
      const d = hav(lat, lng, o.lat, o.lon); if (d > 300) return
      const ns = nsim(hc.name || '', o.name), sc = (1 - d / 300) * 0.5 + ns * 0.5
      if (d < 80 || ns > 0.7) candidates.push({ sc, hi, oi, dist: Math.round(d) })
    })
  })
  candidates.sort((a, b) => b.sc - a.sc)
  const usedHC = {}, usedOSM = {}, matchedOSM = {}
  candidates.forEach(p => {
    if (usedHC[p.hi] || usedOSM[p.oi]) return
    usedHC[p.hi] = true; usedOSM[p.oi] = true
    matchedOSM[state.osmData[p.oi].id] = true
    state.compared.push({ status: 'match', hc: primary[p.hi], osm: state.osmData[p.oi], dist: p.dist })
  })
  primary.forEach((hc, hi) => {
    if (!usedHC[hi]) state.compared.push({ status: 'missing', hc, osm: null, dist: null })
  })

  // ── One-to-one secondary match (OSM-only vs unselected HC) ────
  const nvCands = []
  state.osmData.forEach((o, oi) => {
    if (matchedOSM[o.id]) return
    secondary.forEach((hc, hi) => {
      const d = hav(o.lat, o.lon, parseFloat(hc.lat), parseFloat(hc.lng)); if (d > 300) return
      const ns = nsim(o.name, hc.name || ''), sc = (1 - d / 300) * 0.5 + ns * 0.5
      if (d < 80 || ns > 0.7) nvCands.push({ sc, oi, hi })
    })
  })
  nvCands.sort((a, b) => b.sc - a.sc)
  const usedNvHC = {}, partialForOI = {}
  nvCands.forEach(p => {
    if (usedNvHC[p.hi] || partialForOI[p.oi] !== undefined) return
    usedNvHC[p.hi] = true; partialForOI[p.oi] = secondary[p.hi]
  })
  state.osmData.forEach((o, oi) => {
    if (matchedOSM[o.id]) return
    state.compared.push({ status: 'osm-only', hc: null, osm: o, dist: null, hcPartial: partialForOI[oi] || null })
  })

  document.getElementById('shc').textContent = primary.length
  document.getElementById('sosm').textContent = state.osmData.length
  document.getElementById('smat').textContent = state.compared.filter(c => c.status === 'match').length
  document.getElementById('smis').textContent = state.compared.filter(c => c.status === 'missing').length
  document.getElementById('sonly').textContent = state.compared.filter(c => c.status === 'osm-only').length
  document.getElementById('rs').style.display = 'block'
  renderTable()
}
