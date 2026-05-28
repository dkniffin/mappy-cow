import { addOSMTag } from './osm-tags.js'
import { initMap, updateScripts, copyScript } from './map.js'
import { loadHC, loadOSM, maybeCompare } from './data-loader.js'
import { renderTable, exportCSV } from './table.js'

// Initialise default OSM tag and map
addOSMTag('diet:vegan', 'only')
initMap()

// Hook up HC category checkboxes
document.getElementById('hc-cats').addEventListener('change', maybeCompare)

// Hook up OSM logic radio buttons
document.querySelectorAll('[name="osm-logic"]').forEach(r => r.addEventListener('change', updateScripts))

// Hook up OSM tag list: input changes and delete button clicks (delegated)
const tagList = document.getElementById('osm-tag-list')
tagList.addEventListener('input', updateScripts)
tagList.addEventListener('click', e => {
  if (e.target.classList.contains('tag-del')) {
    e.target.parentElement.remove()
    updateScripts()
  }
})

// Hook up tag button
document.querySelector('.add-tag-btn').addEventListener('click', () => {
  addOSMTag('', '')
  updateScripts()
})

// Hook up copy script buttons
document.getElementById('copy-hc-btn').addEventListener('click', function () {
  copyScript('hc-script', 'n3', this)
})
document.getElementById('copy-osm-btn').addEventListener('click', function () {
  copyScript('osm-script', 'n5', this)
})

// Hook up file inputs
document.getElementById('hc-file').addEventListener('change', e => loadHC(e.target))
document.getElementById('osm-file').addEventListener('change', e => loadOSM(e.target))

// Hook up results table search/filter
document.getElementById('srch').addEventListener('input', renderTable)
document.getElementById('ftype').addEventListener('change', renderTable)

// Hook up export CSV button
document.getElementById('export-btn').addEventListener('click', exportCSV)
