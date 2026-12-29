import type { Logo } from '@/lib/logo'

const K = '#FFD83D', P = '#fff', H = '#3EDC97', M = '#FF5C5C', T = '#111'
const gambar: Record<Logo, React.ReactNode> = {
  grafik: <><rect x="16" y="36" width="17" height="21" fill={P} /><rect x="40" y="23" width="17" height="34" fill={K} /><rect x="64" y="9" width="17" height="48" fill={P} /><path d="M8 57H89" /></>,
  tabung: <><path d="M24 14V50C24 60 73 60 73 50V14" fill={P} /><path d="M24 26C24 36 73 36 73 26M24 38C24 48 73 48 73 38" /><ellipse cx="48.500" cy="14" rx="24.500" ry="8" fill={K} /></>,
  web: <><rect x="14" y="7" width="68" height="50" rx="6" fill={P} /><path d="M14 20H82M36 31L28 38.500L36 46M60 31L68 38.500L60 46M52 29L44 48" /></>,
  kode: <><rect x="12" y="7" width="72" height="50" rx="7" fill={T} /><path d="M26 22L38 32L26 42" stroke={H} /><path d="M46 43H66" stroke={K} /></>,
  hp: <><rect x="28" y="4" width="34" height="55" rx="6" fill={P} /><path d="M41 50H49" /><rect x="36" y="14" width="18" height="12" rx="3" fill={M} /><path d="M52 29V51L58 46L63 56L69 53L64 43L72 42Z" fill={K} /></>,
  papan: <><rect x="25" y="10" width="46" height="48" rx="5" fill={K} /><rect x="38" y="4" width="20" height="11" rx="3" fill={P} /><path d="M33 28L37 32L43 24M33 44L37 48L43 40M51 28H63M51 44H63" /></>,
  alur: <><path d="M30 32H36M60 32H66" /><rect x="6" y="21" width="24" height="22" rx="4" fill={P} /><path d="M48 16L62 32L48 48L34 32Z" fill={H} /><rect x="66" y="21" width="24" height="22" rx="4" fill={P} /></>,
  gembok: <><path d="M34 30V20a14 14 0 0 1 28 0V30" /><rect x="24" y="28" width="48" height="31" rx="7" fill={K} /><circle cx="48" cy="41" r="4" fill={T} /><path d="M48 44V50" /></>,
  robot: <><path d="M48 14V6" /><circle cx="48" cy="6" r="3" fill={M} /><path d="M16 32V42M80 32V42" /><rect x="24" y="14" width="48" height="43" rx="10" fill={P} /><circle cx="38" cy="32" r="5" fill={H} /><circle cx="58" cy="32" r="5" fill={H} /><path d="M38 46H58" /></>,
  gim: <><path d="M30 16H66C82 16 90 52 80 55C72 58 66 44 60 44H36C30 44 24 58 16 55C6 52 14 16 30 16Z" fill={P} /><path d="M32 24V36M26 30H38" /><circle cx="62" cy="34" r="3.500" fill={M} /><circle cx="70" cy="26" r="3.500" fill={H} /></>,
  jaringan: <><path d="M48 32L20 14M48 32L78 16M48 32L24 52M48 32L74 50" /><circle cx="48" cy="32" r="11" fill={K} /><circle cx="18" cy="13" r="7" fill={P} /><circle cx="79" cy="15" r="7" fill={H} /><circle cx="22" cy="52" r="7" fill={M} /><circle cx="76" cy="51" r="7" fill={P} /></>,
  awan: <><path d="M26 46C8 46 8 24 26 24C28 6 56 4 61 20C78 16 86 46 68 46Z" fill={P} /><path d="M47 58V34M38 42L47 33L56 42" /></>,
  chip: <><path d="M36 4V14M48 4V14M60 4V14M36 50V60M48 50V60M60 50V60M18 22H28M18 32H28M18 42H28M68 22H78M68 32H78M68 42H78" /><rect x="27" y="13" width="42" height="38" rx="6" fill={H} /><rect x="39" y="24" width="18" height="16" rx="3" fill={P} /></>,
  hitung: <><rect x="26" y="4" width="44" height="56" rx="7" fill={P} /><rect x="34" y="12" width="28" height="12" rx="2" fill={H} /><path d="M37 35V35.100M48 35V35.100M59 35V35.100M37 48V48.100M48 48V48.100M59 48V48.100" strokeWidth="6.500" /></>,
  koin: <><path d="M14 46V52C14 60 48 60 48 52V46" fill={K} /><ellipse cx="31" cy="46" rx="17" ry="6" fill={K} /><path d="M14 35V41C14 49 48 49 48 41V35" fill={K} /><ellipse cx="31" cy="35" rx="17" ry="6" fill={P} /><circle cx="64" cy="27" r="20" fill={K} /><path d="M70 20C64 15 57 18 58 23C59 28 70 26 70 32C70 37 62 39 57 34M64 13V17M64 37V41" strokeWidth="3.500" /></>,
  toko: <><path d="M20 28V58H76V28" fill={P} /><path d="M18 7H78L84 24C84 33 72 33 72 24C72 33 60 33 60 24C60 33 48 33 48 24C48 33 36 33 36 24C36 33 24 33 24 24C24 33 12 33 12 24Z" fill={M} /><rect x="30" y="39" width="14" height="19" fill={K} /><rect x="54" y="39" width="13" height="10" fill={H} /></>,
  kotak: <><path d="M48 5L78 18V46L48 59L18 46V18Z" fill={K} /><path d="M18 18L48 31L78 18M48 31V59M33 11.500L63 24.500V34" /></>,
  timbangan: <><path d="M48 8V56M32 57H64M20 16H76" /><path d="M20 16L10 38H30ZM76 16L66 38H86Z" fill={P} /><path d="M8 38H32C32 49 8 49 8 38Z" fill={K} /><path d="M64 38H88C88 49 64 49 64 38Z" fill={H} /><circle cx="48" cy="9" r="4" fill={M} /></>,
  bendera: <><path d="M26 6V60" /><path d="M26 8C40 2 54 16 76 8V24C54 32 40 18 26 24Z" fill={M} /><path d="M26 24C40 18 54 32 76 24V40C54 48 40 34 26 40Z" fill={P} /></>,
  lentera: <><path d="M40 10a8 8 0 0 1 16 0" /><path d="M34 20L40 10H56L62 20Z" fill={P} /><rect x="32" y="20" width="32" height="32" rx="4" fill={P} /><path d="M48 26C58 36 54 45 48 45C42 45 38 36 48 26Z" fill={K} /><path d="M28 56H68" /></>,
  obrolan: <><path d="M12 6H56Q62 6 62 12V32Q62 38 56 38H30L18 48V38H12Q6 38 6 32V12Q6 6 12 6Z" fill={P} /><path d="M20 30L30 13L40 30M24 25H36" strokeWidth="3.500" /><path d="M50 26H82Q88 26 88 32V46Q88 52 82 52H78V60L68 52H50Q44 52 44 46V32Q44 26 50 26Z" fill={K} /><path d="M56 39V39.100M66 39V39.100M76 39V39.100" strokeWidth="6" /></>,
  kaca: <><path d="M56 40L76 58" strokeWidth="8" /><circle cx="42" cy="27" r="21" fill={P} /><path d="M32 34V28M42 34V18M52 34V24" stroke={T} /></>,
  atom: <><ellipse cx="48" cy="32" rx="38" ry="12" fill={P} fillOpacity=".7" /><ellipse cx="48" cy="32" rx="30" ry="11" transform="rotate(58 48 32)" /><ellipse cx="48" cy="32" rx="30" ry="11" transform="rotate(-58 48 32)" /><circle cx="48" cy="32" r="6" fill={M} /></>,
  labu: <><path d="M40 6V24L22 50C18 56 22 60 28 60H68C74 60 78 56 74 50L56 24V6" fill={P} /><path d="M31 40H65L74 52C77 57 73 60 68 60H28C23 60 19 57 22 52Z" fill={H} /><path d="M35 6H61" /><circle cx="44" cy="50" r="2.500" fill={P} strokeWidth="3" /></>,
  daun: <><path d="M20 50C12 16 46 6 80 8C82 42 58 62 28 52Z" fill={H} /><path d="M12 60C28 40 44 30 62 22M40 36V24M34 42H50" /></>,
  hati: <><path d="M48 58C10 36 14 8 32 8C41 8 46 14 48 19C50 14 55 8 64 8C82 8 86 36 48 58Z" fill={M} /><path d="M48 24V42M39 33H57" stroke={P} strokeWidth="6" /></>,
  palet: <><path d="M48 6C20 6 8 24 12 38C16 54 34 60 46 58C54 56 46 46 54 42C64 38 84 46 86 30C88 16 68 6 48 6Z" fill={P} /><circle cx="30" cy="26" r="5" fill={M} /><circle cx="48" cy="18" r="5" fill={K} /><circle cx="67" cy="24" r="5" fill={T} /><circle cx="29" cy="42" r="5" fill={H} /></>,
  bola: <><circle cx="48" cy="32" r="27" fill={P} /><path d="M48 21L59 29L55 42H41L37 29Z" fill={T} /><path d="M48 21V6M59 29L73 23M55 42L64 53M41 42L32 53M37 29L23 23" /></>,
  orang: <><circle cx="28" cy="20" r="9" fill={H} /><path d="M10 56C10 34 46 34 46 56Z" fill={H} /><circle cx="68" cy="20" r="9" fill={M} /><path d="M50 56C50 34 86 34 86 56Z" fill={M} /><circle cx="48" cy="24" r="10" fill={K} /><path d="M27 60C27 36 69 36 69 60Z" fill={K} /></>,
  bumi: <><circle cx="48" cy="32" r="27" fill={P} /><path d="M27 15C38 14 44 20 38 27C32 33 28 31 22 36" fill={H} /><path d="M74 26C62 22 54 28 58 36C62 43 60 48 57 57" fill={H} /></>,
  tiang: <><path d="M14 22L48 5L82 22Z" fill={K} /><path d="M24 24V48M40 24V48M56 24V48M72 24V48" strokeWidth="6" /><path d="M12 24H84" /><rect x="12" y="49" width="72" height="9" rx="2" fill={P} /></>,
  gir: <><path d="M43 5H53L55 13L62 16L69 12L76 19L72 26L75 32L83 34V36L75 38L72 45L76 51L69 58L62 54L55 57H41L34 54L27 58L20 51L24 45L21 38L13 36V34L21 32L24 26L20 19L27 12L34 16L41 13Z" fill={K} /><circle cx="48" cy="35" r="10" fill={P} /></>,
  toga: <><path d="M26 30V46C26 56 70 56 70 46V30" fill={H} /><path d="M48 8L88 24L48 40L8 24Z" fill={P} /><path d="M48 24L78 30V48" /><circle cx="78" cy="51" r="4" fill={K} /></>,
  buku: <><path d="M48 16Q34 6 14 10V52Q34 48 48 57Q62 48 82 52V10Q62 6 48 16Z" fill={P} /><path d="M48 16V57M24 22L38 25M24 33L38 36M72 22L58 25M72 33L58 36" /></>,
  lampu: <><path d="M38 46C38 38 28 36 28 23A20 20 0 0 1 68 23C68 36 58 38 58 46Z" fill={K} /><path d="M39 53H57M43 60H53M42 26L48 32L54 26M48 32V45" /></>,
  pensil: <><path d="M18 58L22 42L62 6L78 22L38 56Z" fill={K} /><path d="M52 15L68 31M22 42L38 56" /><path d="M18 58L20 50L27 56Z" fill={T} /><path d="M52 58H82" /></>,
}
export function Gambar({ logo }: { logo: Logo }) {
  return <svg className="gbr" viewBox="0 0 96 64" fill="none" stroke="#111" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{gambar[logo]}</svg>
}
