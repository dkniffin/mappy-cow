import { addOSMTag } from './osm-tags.js'
import { initMap, copyScript } from './map.js'
import { loadHC, fetchOSM, maybeCompare } from './data-loader.js'
import { renderTable, exportCSV } from './table.js'

// Initialise default OSM tag and map
addOSMTag('diet:vegan', 'only')
initMap()

// HC category checkboxes
document.getElementById('hc-cats').addEventListener('change', maybeCompare)

// OSM tag list: delete button clicks (delegated)
document.getElementById('osm-tag-list').addEventListener('click', e => {
  if (e.target.classList.contains('tag-del')) e.target.parentElement.remove()
})

// Add tag button
document.querySelector('.add-tag-btn').addEventListener('click', () => addOSMTag('', ''))

// Copy HC script button
document.getElementById('copy-hc-btn').addEventListener('click', function () {
  copyScript('hc-script', 'n3', this)
})

// Fetch OSM button
document.getElementById('fetch-osm-btn').addEventListener('click', fetchOSM)

// File inputs
document.getElementById('hc-file').addEventListener('change', e => loadHC(e.target))

// Results table search/filter
document.getElementById('srch').addEventListener('input', renderTable)
document.getElementById('ftype').addEventListener('change', renderTable)

// Export CSV
document.getElementById('export-btn').addEventListener('click', exportCSV)
