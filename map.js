import { state } from './state.js'
import { buildOSMScript } from './osm-tags.js'
import { HC_SCRAPER_TEMPLATE } from './hc-scraper-template.js'

export function calcStep(b) {
  const a = (b[2] - b[0]) * (b[3] - b[1])
  if (a < 5) return 0.5
  if (a < 50) return 1.0
  if (a < 300) return 2.0
  return 3.0
}

export function updateScripts() {
  if (!state.selectedBbox) return
  const b = state.selectedBbox, step = calcStep(b)
  document.getElementById('hc-script').textContent = HC_SCRAPER_TEMPLATE
    .replace(/LAT_MIN/g, b[0]).replace(/LAT_MAX/g, b[2])
    .replace(/LNG_MIN/g, b[1]).replace(/LNG_MAX/g, b[3])
    .replace(/STEP/g, step)
  document.getElementById('osm-script').textContent = buildOSMScript()
}

export function copyScript(preId, stepId, btn) {
  const text = document.getElementById(preId).textContent || ''
  if (!text.trim() || text.startsWith('Select') || text.startsWith('Add')) return
  navigator.clipboard.writeText(text.trim()).then(() => {
    btn.textContent = 'Copied!'
    document.getElementById(stepId).className = 'sn done'
    setTimeout(() => { btn.textContent = 'Copy script' }, 2000)
  })
}

function onBboxSelected() {
  const b = state.selectedBbox, step = calcStep(b)
  const tiles = Math.ceil((b[2] - b[0]) / step) * Math.ceil((b[3] - b[1]) / step)
  const mins = Math.max(1, Math.round(tiles * 0.7 / 60))
  document.getElementById('bbox-info').textContent =
    `S ${b[0]}  W ${b[1]}  N ${b[2]}  E ${b[3]}  —  ~${tiles} tiles, ~${mins} min`
  document.getElementById('n2').className = 'sn done'
  updateScripts()
}

export function initMap() {
  const map = L.map('map').setView([20, 10], 2)
  L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
    attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> © <a href="https://carto.com/">CARTO</a>',
    subdomains: 'abcd', maxZoom: 19
  }).addTo(map)

  let drawMode = false, isDrawing = false, drawStart = null, selRect = null

  const RectBtn = L.Control.extend({
    options: { position: 'topleft' },
    onAdd() {
      const wrap = L.DomUtil.create('div', 'leaflet-bar leaflet-control draw-ctrl')
      const a = L.DomUtil.create('a', '', wrap)
      a.id = 'draw-btn'; a.href = '#'; a.title = 'Draw selection rectangle'
      L.DomEvent.on(wrap, 'click', e => {
        L.DomEvent.stopPropagation(e); L.DomEvent.preventDefault(e)
        setDrawMode(!drawMode)
      })
      L.DomEvent.disableClickPropagation(wrap)
      return wrap
    }
  })
  map.addControl(new RectBtn())

  function setDrawMode(on) {
    drawMode = on
    const a = document.getElementById('draw-btn')
    if (on) { a.classList.add('active'); map.dragging.disable(); map.getContainer().style.cursor = 'crosshair' }
    else { a.classList.remove('active'); map.dragging.enable(); map.getContainer().style.cursor = '' }
  }

  map.on('mousedown', e => {
    const shiftDraw = e.originalEvent.shiftKey && !drawMode
    if (!drawMode && !shiftDraw) return
    if (shiftDraw) map.dragging.disable()
    isDrawing = true; drawStart = e.latlng
    if (selRect) { map.removeLayer(selRect); selRect = null }
  })

  map.on('mousemove', e => {
    if (!isDrawing || !drawStart) return
    if (selRect) map.removeLayer(selRect)
    selRect = L.rectangle([drawStart, e.latlng], { color: '#2d7a3a', weight: 2, fillOpacity: 0.12 }).addTo(map)
  })

  map.on('mouseup', e => {
    if (!isDrawing) return
    isDrawing = false
    if (!e.originalEvent.shiftKey && !drawMode) map.dragging.enable()
    if (!drawStart) return
    const a = e.latlng
    const lat1 = Math.min(drawStart.lat, a.lat), lat2 = Math.max(drawStart.lat, a.lat)
    const lon1 = Math.min(drawStart.lng, a.lng), lon2 = Math.max(drawStart.lng, a.lng)
    drawStart = null
    if (lat2 - lat1 < 0.005 || lon2 - lon1 < 0.005) {
      if (selRect) { map.removeLayer(selRect); selRect = null }
      return
    }
    state.selectedBbox = [
      parseFloat(lat1.toFixed(4)), parseFloat(lon1.toFixed(4)),
      parseFloat(lat2.toFixed(4)), parseFloat(lon2.toFixed(4))
    ]
    if (drawMode) setDrawMode(false)
    onBboxSelected()
  })

  L.control.locate().addTo(map)
}
