// Body figure. Each shape is one half of the body; the other half is mirrored.

const OUTLINE = 'M50 27L45 28C45 34 43 36 36 38C27 40 22 43 21 52C20 60 18 66 17 74C15 82 13 88 12 96C11 104 9 110 8 116C6 120 7 127 10 128C13 129 15 124 15 118C18 110 21 100 22 92C24 86 26 80 27 74L30 60C31 70 34 80 35 90C35 98 32 106 32 114C31 128 33 142 36 156C36 162 35 166 35 170C33 180 35 190 38 204L37 210C34 213 35 216 39 216L45 215C46 212 45 208 44 204C45 194 48 184 47 172C47 166 46 162 46 156C48 142 49 130 50 118Z';

const SHOULDER = ['shoulders', 'M35 40C28 40 23 44 22 53C22 57 23 60 24 61C28 56 31 50 38 43Z'];
const UPPER_ARM = ['arms', 'M29 57C23 61 19 72 20 81C24 81 27 75 28 68Z'];
const FOREARM = ['arms', 'M20 85C16 90 13 101 11 112L14 113C19 105 23 95 24 85Z'];

const FRONT = [
  SHOULDER, UPPER_ARM, FOREARM,
  ['chest', 'M49 45C43 43 38 44 34 49C31 54 31 59 33 62C38 66 45 65 49 62Z'],
  ['core', 'M42 68Q46 66 49 68L49 77Q45 79 42 77ZM42 80Q46 79 49 80L49 89Q45 91 42 89ZM42 92Q46 91 49 92L49 107Q45 106 43 101Z'],
  ['core', 'M34 67C38 69 40 70 40 72L41 103L36 98C37 88 36 76 34 67Z'],
  ['legs', 'M34 112C32 128 34 142 38 153L41 153C38 140 37 126 38 116ZM40 117C39 130 40 142 43 154C47 148 47 130 48 120Z'],
  ['legs', 'M37 168C35 178 37 189 40 199L42 197C42 188 42 178 40 168ZM43 167C47 174 46 182 43 190C43 182 42 174 43 167Z'],
];

const BACK = [
  SHOULDER, UPPER_ARM, FOREARM,
  ['back', 'M49 30L45 33C43 38 39 40 36 41C43 45 46 54 49 68Z'],
  ['back', 'M33 50C33 64 37 80 43 92L48 86L47 68C44 60 39 53 33 50Z'],
  ['back', 'M44 94L49 89L49 106L43 103Z'],
  ['legs', 'M49 109C42 106 35 110 34 119C35 128 43 131 49 125Z'],
  ['legs', 'M34 131C34 141 36 148 38 155L41 154L41 134ZM43 134L43 155L45 155C47 146 48 138 48 129Z'],
  ['legs', 'M37 164C33 172 36 184 40 188C41 180 41 172 40 165ZM43 165C43 173 42 181 42 188C47 184 47 172 45 165Z'],
];

function view(shapes, muscles) {
  const half = `<path class="skin" d="${OUTLINE}"/>${shapes.map(([m, d]) => `<path class="${muscles.includes(m) ? 'muscle hit' : 'muscle'}" d="${d}"/>`).join('')}`;
  return `<ellipse class="skin" cx="50" cy="15" rx="9.5" ry="12"/>${half}<g transform="matrix(-1 0 0 1 100 0)">${half}</g>`;
}

/** `both` shows front and back. Otherwise the side with more of the work is shown. */
export function bodySvg(muscles, both = false) {
  const label = `Muscles: ${muscles.join(', ') || 'rest'}`;
  const side = muscles.includes('back') && !muscles.includes('chest') ? BACK : FRONT;
  return both
    ? `<svg class="body both" viewBox="0 0 210 220" role="img" aria-label="${label}">${view(FRONT, muscles)}<g transform="translate(110 0)">${view(BACK, muscles)}</g></svg>`
    : `<svg class="body" viewBox="0 0 100 220" role="img" aria-label="${label}">${view(side, muscles)}</svg>`;
}
