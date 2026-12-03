/** Lowercase and strip accents so "chinchina" matches "Chinchiná". */
export function normalize(value = '') {
  return value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim()
}

/** "Carrera 23 # 65-11 (ficticia)" → "Carrera 23 # 65-11" */
export function cleanAddress(address = '') {
  return address.replace(/\s*\(ficticia\)\s*/i, '').trim()
}

export function pluralize(count, singular, plural = `${singular}s`) {
  return `${count} ${count === 1 ? singular : plural}`
}
