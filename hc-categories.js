export const HC_CATS = [
  { id: 'vegan-rest',   match: h => h.entrytype === 1 && h.category === 0 && h.vegan === 1 && h.vegonly === 1 },
  { id: 'veg-rest',     match: h => h.entrytype === 1 && h.category === 0 && h.vegan !== 1 && h.vegonly === 1 },
  { id: 'veg-opt-rest', match: h => h.entrytype === 1 && h.category === 0 && h.vegan !== 1 && h.vegonly !== 1 },
  { id: 'health-store', match: h => h.entrytype === 2 && h.category === 1 },
  { id: 'veg-store',    match: h => h.entrytype === 2 && h.category === 2 },
  { id: 'bakery',       match: h => h.entrytype === 2 && h.category === 3 },
  { id: 'bnb',          match: h => h.entrytype === 2 && h.category === 4 },
  { id: 'delivery',     match: h => h.entrytype === 2 && h.category === 5 },
  { id: 'catering',     match: h => h.entrytype === 2 && h.category === 6 },
  { id: 'org',          match: h => h.entrytype === 2 && h.category === 7 },
  { id: 'farmers-mkt',  match: h => h.entrytype === 2 && h.category === 8 },
  { id: 'food-truck',   match: h => h.entrytype === 2 && h.category === 10 },
  { id: 'mkt-vendor',   match: h => h.entrytype === 2 && h.category === 11 },
  { id: 'ice-cream',    match: h => h.entrytype === 2 && h.category === 12 },
  { id: 'juice-bar',    match: h => h.entrytype === 2 && h.category === 13 },
  { id: 'professional', match: h => h.entrytype === 2 && h.category === 14 },
  { id: 'coffee-tea',   match: h => h.entrytype === 2 && h.category === 15 },
  { id: 'spa',          match: h => h.entrytype === 2 && h.category === 16 },
  { id: 'other',        match: h => h.entrytype === 2 && h.category === 99 }
]

export function getSelectedCats() {
  return HC_CATS.filter(cat => {
    const cb = document.getElementById('hc-cat-' + cat.id)
    return cb && cb.checked
  })
}

export function hcMatches(hc, cats) {
  return cats.some(cat => cat.match(hc))
}
