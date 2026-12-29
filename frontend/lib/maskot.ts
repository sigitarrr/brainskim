// Skim, maskot BrainSkim. Satu gambar dipakai di browser, logo, dan FigCraft.
const _T = '#111111', _K = '#FFD83D', _P = '#FFFFFF', _H = '#3EDC97'
const _kepala = `<path d="M55 40V20L85 6V40Z" fill="${_K}" stroke="${_T}" stroke-width="5" stroke-linejoin="round"/><path d="M44 66L53 38H87L96 66Z" fill="${_T}" stroke="${_T}" stroke-width="5" stroke-linejoin="round"/>`
export type Pose = 'diam' | 'baca' | 'ngintip' | 'nandain' | 'senang' | 'panik' | 'jam' | 'tidur'
export function maskot(pose: Pose = 'diam') {
  const g = (d: string, w = 6) => `<path d="${d}" fill="none" stroke="${_T}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
  const mata = (x: number, dx = 0, dy = 0, r = 6) => `<g class="mata"><circle cx="${x}" cy="98" r="13" fill="${_P}" stroke="${_T}" stroke-width="4"/><circle class="pupil" cx="${x + dx}" cy="${98 + dy}" r="${r}" fill="${_T}"/></g>`
  const lengan = ({
    diam: g('M36 116Q20 122 20 138') + g('M104 116Q120 122 120 138'),
    nandain: g('M36 112Q18 108 12 94') + g('M104 112Q122 108 128 94'),
    senang: g('M36 110Q16 100 14 78') + g('M104 110Q124 100 126 78'),
    panik: g('M36 112Q14 108 20 82') + g('M104 112Q126 108 120 82'),
    jam: g('M36 112Q14 108 20 82') + g('M104 116Q116 116 120 104'),
    tidur: g('M36 118Q24 126 30 140') + g('M104 118Q116 126 110 140'),
  } as Partial<Record<Pose, string>>)[pose] || ''
  const wajah = {
    diam: mata(54, 2, 1) + mata(86, 2, 1) + g('M62 120Q70 127 78 120', 4.5),
    baca: mata(54, 0, 5) + mata(86, 0, 5),
    ngintip: mata(54, 0, -1) + mata(86, 0, -1),
    nandain: mata(54, 0, -5) + mata(86, 0, -5) + g('M62 121Q70 127 78 121', 4.5),
    senang: g('M43 101Q54 87 65 101', 5) + g('M75 101Q86 87 97 101', 5) + `<path d="M58 113H82Q80 129 70 129T58 113Z" fill="#FF5C5C" stroke="${_T}" stroke-width="4" stroke-linejoin="round"/>`,
    panik: mata(54, 0, 0, 3.5) + mata(86, 0, 0, 3.5) + `<ellipse cx="70" cy="122" rx="6.5" ry="7.5" fill="${_T}"/>`,
    jam: mata(54, 4, -1, 4.5) + mata(86, 4, -1, 4.5) + `<ellipse cx="70" cy="122" rx="6.5" ry="7.5" fill="${_T}"/>`,
    tidur: g('M43 99Q54 107 65 99', 5) + g('M75 99Q86 107 97 99', 5) + `<circle cx="70" cy="120" r="4" fill="${_T}"/>`,
  }[pose]
  const tambahan = ({
    baca: `<path d="M22 114L70 122L118 114V149L70 157L22 149Z" fill="${_P}" stroke="${_T}" stroke-width="5" stroke-linejoin="round"/>` + g('M70 122V157', 4) + g('M33 127L59 131M33 137L59 141M81 131L107 127M81 141L107 137', 3.5),
    panik: `<path d="M118 48Q128 62 118 66Q108 62 118 48Z" fill="${_P}" stroke="${_T}" stroke-width="4" stroke-linejoin="round"/>`,
    jam: `<circle cx="121" cy="84" r="19" fill="${_P}" stroke="${_T}" stroke-width="5"/>` + g('M121 73V84L129 89', 4.5) + `<path d="M26 44Q36 58 26 62Q16 58 26 44Z" fill="${_P}" stroke="${_T}" stroke-width="4" stroke-linejoin="round"/>`,
    tidur: g('M112 52H128L112 70H128', 5) + g('M128 22H138L128 34H138', 4),
  } as Partial<Record<Pose, string>>)[pose] || ''
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 144 194" width="144" height="194" class="maskot ${pose}" aria-hidden="true">`
    + `<g class="kaki">${g('M55 176V188H45')}${g('M85 176V188H95')}</g><g class="badan">${lengan}${_kepala}`
    + `<rect x="36" y="62" width="68" height="104" rx="22" fill="${_K}" stroke="${_T}" stroke-width="5"/>`
    + `<path d="M36 139H104V166Q104 179 97 179H76V168H64V179H43Q36 179 36 166Z" fill="${_H}" stroke="${_T}" stroke-width="5" stroke-linejoin="round"/>` + (pose == 'baca' ? '' : g('M46 150H56V157H46Z', 3))
    + wajah + tambahan + `</g></svg>`
}
// Logo: kepala Skim. Ikon tab browser ada di app/icon.svg.
export function logoSkim() {
  const mata = (x: number) => `<circle cx="${x}" cy="93" r="14" fill="${_P}" stroke="${_T}" stroke-width="5"/><circle cx="${x + 2}" cy="94" r="7" fill="${_T}"/>`
  const isi = _kepala + `<path d="M36 119V84Q36 62 58 62H82Q104 62 104 84V119Z" fill="${_K}" stroke="${_T}" stroke-width="5" stroke-linejoin="round"/>` + mata(54) + mata(86)
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="31 2 78 120" width="78" height="120" class="logo" aria-hidden="true">${isi}</svg>`
}
