import { state } from './state.js'
import { compareData } from './compare.js'
import { buildOverpassQuery } from './osm-tags.js'

const ORDERED_CATS = [
  ['vegan-rest', 'Vegan restaurant'], ['veg-rest', 'Vegetarian restaurant'], ['veg-opt-rest', 'Veg-options restaurant'],
  ['health-store', 'Health store'], ['veg-store', 'Veg store'], ['bakery', 'Bakery'], ['bnb', 'B&B'],
  ['delivery', 'Delivery'], ['catering', 'Catering'], ['org', 'Organization'], ['farmers-mkt', "Farmer's market"],
  ['food-truck', 'Food truck'], ['mkt-vendor', 'Market vendor'], ['ice-cream', 'Ice cream'],
  ['juice-bar', 'Juice bar'], ['professional', 'Professional'], ['coffee-tea', 'Coffee & tea'], ['spa', 'Spa'], ['other', 'Other']
]

const OVERPASS_ENDPOINTS = [
  'https://overpass.openstreetmap.fr/api/interpreter',
  'https://overpass-api.de/api/interpreter',
  'https://lz4.overpass-api.de/api/interpreter'
]

export async function fetchOSM() {
  const query = buildOverpassQuery()
  const statusEl = document.getElementById('osm-fetch-stat')
  const btn = document.getElementById('fetch-osm-btn')
  if (!query) {
    statusEl.textContent = 'Select an area and add at least one OSM tag first.'
    return
  }
  btn.disabled = true
  let elements = null
  for (const endpoint of OVERPASS_ENDPOINTS) {
    try {
      statusEl.textContent = `Querying ${endpoint}…`
      const r = await fetch(endpoint, { method: 'POST', body: new URLSearchParams({ data: query }) })
      const d = await r.json()
      if (d.elements) { elements = d.elements; break }
    } catch (e) { /* try next */ }
  }
  btn.disabled = false
  if (!elements) {
    statusEl.textContent = 'Error: all Overpass endpoints failed.'
    return
  }
  state.osmData = elements.map(el => {
    const lat = el.lat || (el.center && el.center.lat)
    const lon = el.lon || (el.center && el.center.lon)
    return { id: el.id, name: (el.tags && el.tags.name) || '', lat, lon, tags: el.tags || {}, type: el.type }
  }).filter(el => el.name && el.lat && el.lon)
  statusEl.textContent = `${state.osmData.length} entries loaded.`
  document.getElementById('n5').className = 'sn done'
  maybeCompare()
}

export function maybeCompare() {
  if (state.hcData.length && state.osmData.length) compareData()
}

export function loadHC(input) {
  const file = input.files[0]; if (!file) return
  const reader = new FileReader()
  reader.onload = e => {
    try {
      state.hcData = JSON.parse(e.target.result)
      const counts = {}
      state.hcData.forEach(x => { const k = x.hc_category || 'other'; counts[k] = (counts[k] || 0) + 1 })
      const parts = ORDERED_CATS.filter(e => counts[e[0]]).map(e => `${counts[e[0]]} ${e[1]}`)
      document.getElementById('hc-stat').textContent = `${state.hcData.length} entries loaded: ${parts.join(', ')}`
      document.getElementById('n4').className = 'sn done'
      maybeCompare()
    } catch (err) {
      document.getElementById('hc-stat').textContent = 'Error: ' + err.message
    }
  }
  reader.readAsText(file)
}
