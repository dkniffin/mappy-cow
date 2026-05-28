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

export function buildOSMScript() {
  if (!state.selectedBbox) return 'Select an area above to generate the script.'
  const tags = getOSMTags()
  if (!tags.length) return 'Add at least one OSM tag above.'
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
  const query = queryLines.join('\n')
  return [
    '(async function(){',
    '  var endpoints=[',
    "    'https://overpass.openstreetmap.fr/api/interpreter',",
    "    'https://overpass-api.de/api/interpreter',",
    "    'https://lz4.overpass-api.de/api/interpreter'",
    '  ];',
    `  var q=${JSON.stringify(query)};`,
    '  var elements=null;',
    '  for(var i=0;i<endpoints.length;i++){',
    '    try{',
    '      console.log("Querying "+endpoints[i]+"...");',
    "      var r=await fetch(endpoints[i],{method:'POST',body:'data='+encodeURIComponent(q)});",
    '      var d=await r.json();',
    '      if(d.elements){elements=d.elements;break;}',
    "    }catch(e){console.warn('Failed:',e.message);}",
    '  }',
    "  if(!elements){console.error('All endpoints failed.');return;}",
    "  var blob=new Blob([JSON.stringify(elements)],{type:'application/json'});",
    "  var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='osm.json';a.click();",
    '  console.log("Done! "+elements.length+" OSM elements.");',
    '})();'
  ].join('\n')
}
