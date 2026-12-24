// These match the face, jacket and trail pack palettes in cast.js.
const colors=[
  ['#bcf1e8','#f3ba87','#ee876a','#21191c','#413037','#0ca7a1','#56dfce','#047577','#ffc54e'],
  ['#ffd9df','#eeb081','#e7866c','#281924','#493039','#e95572','#ff8f95','#ad355e','#ac8af7'],
  ['#e6dcff','#e6a876','#d68066','#20171a','#422b2b','#7654b4','#b699ee','#453270','#59488e'],
  ['#ffe4be','#b97855','#ac6452','#211c1b','#302523','#c45932','#d57141','#913d26','#55463d']
]
let serial=0
export function portrait(i=0){
  if(!Number.isInteger(i)||i<0||i>3)i=0
  const [bg,skin,cheek,hair,glint,jacket,light,trim,pack]=colors[i]
  const key='strollPortrait'+(++serial)
  const pair=body=>body+'<g transform="translate(100 0) scale(-1 1)">'+body+'</g>'
  const child=i<2
  const back=[
    pair(`<path d="M26 39C12 35 6 47 10 57Q13 64 7 69C22 72 27 61 25 52L29 47Z"/>
      <path d="M20 44Q12 47 15 57Q15 47 22 47Z" fill="${glint}"/>`),
    `<path d="M58 23C66 4 91 12 89 36Q87 51 95 58C90 68 76 68 72 55Q80 33 60 30Z"/>
      <path d="M65 19Q87 11 86 39Q81 20 69 24Z" fill="${glint}"/>
      <path d="M60 20Q68 22 71 32" fill="none" stroke="#f9c47a" stroke-width="8"/>
      <circle cx="64" cy="21" r="4" fill="#ff8f95"/><circle cx="70" cy="27" r="4" fill="#ff8f95"/>`,
    `<ellipse cx="51" cy="16" rx="15" ry="12" transform="rotate(-12 51 16)"/>
      <path d="M39 16Q43 4 59 8Q46 10 39 16" fill="${glint}"/>
      <path d="M37 21Q49 16 65 20" stroke="#e9ad55" stroke-width="4" fill="none"/>`,
    ''
  ][i]
  const front=[
    `<path d="M22 48Q14 13 49 13Q84 11 78 50L73 55C74 42 53 45 49 28C46 41 26 42 27 55Z"/>
      <path d="M45 19Q29 20 26 37Q31 25 45 19M54 19Q67 23 73 37Q70 21 54 19" fill="${glint}"/>
      ${pair('<path d="M21 41C10 30 11 48 20 44C21 56 32 46 23 41Z" fill="#ffc54e"/><circle cx="21" cy="42" r="3.3" fill="#ffe486"/>')}`,
    `<path d="M21 48Q16 16 48 14C74 11 84 30 77 52L73 57Q74 44 63 32C55 42 38 45 30 41L26 56Z"/>
      <path fill="${glint}" d="M28 36Q34 17 57 20Q37 24 28 36"/>
      <path d="M26 36L34 29M29 39L37 32" fill="none" stroke="#f9c47a" stroke-width="3"/>`,
    `<path d="M24 51C17 30 31 17 49 18C72 16 83 37 75 53L72 57C72 42 58 40 44 29Q42 39 30 44L28 58Z"/>
      <path d="M43 23Q51 34 68 37Q58 32 53 25Z" fill="${glint}"/>`,
    `<path d="M23 52L19 34L23 35Q19 27 23 20L30 24Q38 11 64 13L59 17Q73 14 79 28L75 28Q82 36 75 51L72 54L69 38L63 33Q47 40 31 36L27 54Z"/>
      <path d="M27 30Q34 20 52 18L44 25L59 21Q45 34 27 30" fill="${glint}"/>`
  ][i]
  return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 100 100" aria-hidden="true" focusable="false" style="display:block;overflow:hidden;border-radius:50%" stroke-linecap="round" stroke-linejoin="round">
    <defs><clipPath id="${key}"><circle cx="50" cy="50" r="50"/></clipPath></defs>
    <g clip-path="url(#${key})">
      <circle cx="50" cy="50" r="50" fill="${bg}"/>
      <ellipse cx="39" cy="95" rx="62" ry="31" fill="#fff" opacity=".28"/>
      <path d="M10 104Q12 80 40 75H60Q88 80 90 104Z" fill="${jacket}"/>
      <path d="M10 99Q14 81 39 77L36 86L16 102ZM90 99Q86 81 61 77L64 86L84 102Z" fill="${light}"/>
      ${i<3?pair(`<path d="M26 104Q25 89 32 79" fill="none" stroke="${pack}" stroke-width="8"/><path d="M24 94L31 95" stroke="#fff5c5" stroke-width="3"/>`):''}
      <path d="M39 65L38 81Q50 92 62 81L61 65Z" fill="${skin}"/>
      <path d="M39 67L38 78Q49 84 62 77L61 67Z" fill="#733627" opacity=".25"/>
      <path d="M35 75L50 85L65 75L65 85L50 91L35 85Z" fill="${trim}"/>
      <path d="M50 91V103" fill="none" stroke="${trim}" stroke-width="3"/>
      <path d="M50 91V94" fill="none" stroke="#fff3dd" stroke-width="3"/>
      <g transform="rotate(${[-5,4,-3,2][i]} 50 53)">
        <g fill="${hair}">${back}
          <ellipse cx="50" cy="44" rx="${child?29:27}" ry="28"/>
        </g>
        ${pair(`<circle cx="25" cy="54" r="6" fill="${skin}"/><circle cx="24" cy="54" r="3" fill="${cheek}"/>`)}
        <path fill="${skin}" d="${child?'M24 47Q24 22 50 22Q76 22 76 47L76 55C76 70 61 77 50 77C39 77 24 70 24 55Z':'M26 45Q26 23 50 23Q74 23 74 45L74 54Q72 70 55 76Q50 78 45 76Q28 70 26 54Z'}"/>
        <g fill="${hair}">${front}</g>
        ${pair(`<ellipse cx="34" cy="59" rx="5" ry="2.8" fill="${cheek}" opacity=".8"/>
          <path d="M34 46Q38 43 43 45" fill="none" stroke="${hair}" stroke-width="${i===3?3:2.1}"/>
          <ellipse cx="39" cy="53" rx="${child?3.5:3}" ry="${child?4.4:3.8}" fill="#2b1c24"/>
          <circle cx="38" cy="51.5" r="1.1" fill="white"/>${i===3?'':'<path d="M37 51L35 50" stroke="#2b1c24" stroke-width="1.9"/>'}`)}
        <path d="M49 58Q50 59 51 58" fill="none" stroke="#8b412b" opacity=".38" stroke-width="1.8"/>
        ${child?'<path d="M42 62Q50 65 58 62Q57 70 50 70Q43 70 42 62" fill="#773533"/><path d="M45 68Q50 64 55 68Q50 72 45 68" fill="#f58176"/>':'<path d="M43 63Q50 70 57 63" fill="none" stroke="#773533" stroke-width="2.6"/>'}
      </g>
    </g>
  </svg>`
}
