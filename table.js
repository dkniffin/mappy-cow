import { state } from './state.js'

const PARTIAL_LABELS = {
  'vegan-rest': 'Vegan restaurant', 'veg-rest': 'Vegetarian restaurant', 'veg-opt-rest': 'Veg-options restaurant',
  'health-store': 'Health store', 'veg-store': 'Veg store', 'bakery': 'Bakery', 'bnb': 'B&B',
  'delivery': 'Delivery', 'catering': 'Catering', 'org': 'Organization', 'farmers-mkt': "Farmer's market",
  'food-truck': 'Food truck', 'mkt-vendor': 'Market vendor', 'ice-cream': 'Ice cream',
  'juice-bar': 'Juice bar', 'professional': 'Professional', 'coffee-tea': 'Coffee & tea', 'spa': 'Spa', 'other': 'Other'
}

export function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

export function renderTable() {
  const ft = document.getElementById('ftype').value
  const sr = document.getElementById('srch').value.toLowerCase()
  const showCity = ft !== 'missing'
  const rows = state.compared.filter(c => {
    if (ft !== 'all' && c.status !== ft) return false
    if (sr) {
      const n = ((c.hc && c.hc.name) || (c.osm && c.osm.name) || '').toLowerCase()
      const ci = ((c.osm && c.osm.tags && c.osm.tags['addr:city']) || '').toLowerCase()
      if (!n.includes(sr) && !ci.includes(sr)) return false
    }
    return true
  })
  const cTh = showCity ? '<th>City</th>' : ''
  document.getElementById('thead').innerHTML =
    `<tr><th style="width:110px">Status</th><th>Name</th>${cTh}<th>Coordinates</th><th>Links</th></tr>`
  document.getElementById('tbody').innerHTML = rows.slice(0, 500).map(c => {
    const name = esc((c.hc && c.hc.name) || (c.osm && c.osm.name) || '')
    const city = esc((c.osm && c.osm.tags && c.osm.tags['addr:city']) || '')
    const lat = c.hc ? parseFloat(c.hc.lat).toFixed(5) : (c.osm && c.osm.lat ? c.osm.lat.toFixed(5) : '')
    const lng = c.hc ? parseFloat(c.hc.lng).toFixed(5) : (c.osm && c.osm.lon ? c.osm.lon.toFixed(5) : '')
    const hcUrl = (c.hc && c.hc.pretty_url)
      ? 'https://www.happycow.net/reviews/' + esc(c.hc.pretty_url) : '#'
    let badge, actions
    if (c.status === 'missing') {
      badge = '<span class="badge bm">Missing from OSM</span>'
      const eu = `https://www.openstreetmap.org/edit?lat=${lat}&lon=${lng}&zoom=18`
      const jo = `http://localhost:8111/load_and_zoom?left=${(parseFloat(lng) - 0.002).toFixed(5)}&right=${(parseFloat(lng) + 0.002).toFixed(5)}&top=${(parseFloat(lat) + 0.002).toFixed(5)}&bottom=${(parseFloat(lat) - 0.002).toFixed(5)}`
      actions = `<a href="${hcUrl}" target="_blank">HappyCow</a> &middot; <a href="${eu}" target="_blank">Edit in iD</a> &middot; <a href="${jo}">JOSM</a>`
    } else if (c.status === 'match') {
      badge = `<span class="badge bf">Found (${c.dist}m)</span>`
      actions = `<a href="${hcUrl}" target="_blank">HappyCow</a> &middot; <a href="https://www.openstreetmap.org/${c.osm.type}/${c.osm.id}" target="_blank">OSM</a>`
    } else {
      badge = '<span class="badge bo">OSM only</span>'
      const osmUrl = `https://www.openstreetmap.org/${c.osm.type}/${c.osm.id}`
      const editUrl = `https://www.openstreetmap.org/edit?${c.osm.type}=${c.osm.id}`
      actions = `<a href="${osmUrl}" target="_blank">OSM</a> &middot; <a href="${editUrl}" target="_blank">Edit</a>`
      if (c.hcPartial && c.hcPartial.pretty_url) {
        const partialCat = PARTIAL_LABELS[c.hcPartial.hc_category] || c.hcPartial.hc_category || 'other'
        actions += ` &middot; <a href="https://www.happycow.net/reviews/${esc(c.hcPartial.pretty_url)}" target="_blank">HappyCow (${esc(partialCat)})</a>`
      }
    }
    const cTd = showCity ? `<td>${city}</td>` : ''
    return `<tr><td>${badge}</td><td>${name}</td>${cTd}<td style="font-size:12px;color:#666">${lat}, ${lng}</td><td style="white-space:nowrap">${actions}</td></tr>`
  }).join('')
  document.getElementById('rcount').textContent =
    rows.length + ' rows' + (rows.length > 500 ? ' (first 500 shown)' : '')
}

export function exportCSV() {
  const ft = document.getElementById('ftype').value
  const sr = document.getElementById('srch').value.toLowerCase()
  const rows = state.compared.filter(c => {
    if (ft !== 'all' && c.status !== ft) return false
    if (sr) {
      const n = ((c.hc && c.hc.name) || (c.osm && c.osm.name) || '').toLowerCase()
      if (!n.includes(sr)) return false
    }
    return true
  })
  const lines = ['status,name,city,lat,lon,happycow_id,osm_id,happycow_url,hc_category']
  rows.forEach(c => {
    const n = String((c.hc && c.hc.name) || (c.osm && c.osm.name) || '').replace(/"/g, '""')
    const ci = String((c.osm && c.osm.tags && c.osm.tags['addr:city']) || '').replace(/"/g, '""')
    const la = c.hc ? parseFloat(c.hc.lat).toFixed(6) : (c.osm && c.osm.lat ? c.osm.lat.toFixed(6) : '')
    const lo = c.hc ? parseFloat(c.hc.lng).toFixed(6) : (c.osm && c.osm.lon ? c.osm.lon.toFixed(6) : '')
    const hcUrl = (c.hc && c.hc.pretty_url) ? 'https://www.happycow.net/reviews/' + c.hc.pretty_url
      : (c.hcPartial && c.hcPartial.pretty_url) ? 'https://www.happycow.net/reviews/' + c.hcPartial.pretty_url : ''
    const hcCat = (c.hc && c.hc.hc_category) || (c.hcPartial && c.hcPartial.hc_category) || ''
    lines.push(`"${c.status}","${n}","${ci}",${la},${lo},${(c.hc && c.hc.id) || ''},${(c.osm && c.osm.id) || ''},"${hcUrl}","${hcCat}"`)
  })
  const blob = new Blob([lines.join('\n')], { type: 'text/csv' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob); a.download = 'happycow_osm.csv'; a.click()
}
