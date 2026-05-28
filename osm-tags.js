import { state } from './state.js'

export function getOSMTags() {
  const tags = []
  document.querySelectorAll('.tag-row').forEach(row => {
    const k = row.querySelector('.tag-key').value.trim()
    const v = row.querySelector('.tag-val').value.trim()
    if (k) tags.push({ k, v })
  })
  return tags
}

export function addOSMTag(key, val) {
  const list = document.getElementById('osm-tag-list')
  const row = document.createElement('div')
  row.className = 'tag-row'

  const keyInput = document.createElement('input')
  keyInput.className = 'tag-key'
  keyInput.type = 'text'
  keyInput.placeholder = 'key'
  keyInput.value = key

  const eq = document.createElement('span')
  eq.className = 'tag-eq'
  eq.textContent = '='

  const valInput = document.createElement('input')
  valInput.className = 'tag-val'
  valInput.type = 'text'
  valInput.placeholder = 'value (optional)'
  valInput.value = val

  const delBtn = document.createElement('button')
  delBtn.className = 'tag-del'
  delBtn.title = 'Remove tag'
  delBtn.textContent = '×'

  row.append(keyInput, eq, valInput, delBtn)
  list.appendChild(row)
}

export function buildOverpassQuery() {
  if (!state.selectedBbox) return null
  const tags = getOSMTags()
  if (!tags.length) return null
  const b = state.selectedBbox
  const isOr = document.getElementById('osm-or').checked
  const bbox = b.join(',')
  const queryLines = ['[out:json][timeout:180];', '(']
  tags.forEach(t => {
    const k = t.k.replace(/\\/g, '\\\\').replace(/"/g, '\\"')
    const v = t.v.replace(/\\/g, '\\\\').replace(/"/g, '\\"')
    const filter = v ? `["${k}"="${v}"]` : `["${k}"]`
    if (isOr) {
      queryLines.push(`  node${filter}(${bbox});`)
      queryLines.push(`  way${filter}(${bbox});`)
    }
  })
  if (!isOr) {
    const andFilter = tags.map(t => {
      const k = t.k.replace(/\\/g, '\\\\').replace(/"/g, '\\"')
      const v = t.v.replace(/\\/g, '\\\\').replace(/"/g, '\\"')
      return v ? `["${k}"="${v}"]` : `["${k}"]`
    }).join('')
    queryLines.push(`  node${andFilter}(${bbox});`)
    queryLines.push(`  way${andFilter}(${bbox});`)
  }
  queryLines.push(');')
  queryLines.push('out center;')
  return queryLines.join('\n')
}
