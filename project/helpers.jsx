// Weight Watcher — shared helpers (imperial units)
const WW_WEEKDAYS = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const WW_MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

function fmtStatus(d) {
  let h = d.getHours() % 12; if (h === 0) h = 12;
  return `${h}:${String(d.getMinutes()).padStart(2,'0')}`;
}
function fmtClock(d) {
  let h = d.getHours() % 12; if (h === 0) h = 12;
  return { hm: `${h}:${String(d.getMinutes()).padStart(2,'0')}`, sec: String(d.getSeconds()).padStart(2,'0'), ap: d.getHours() < 12 ? 'AM' : 'PM' };
}
function fmtDate(d) {
  return `${WW_WEEKDAYS[d.getDay()]}, ${WW_MONTHS[d.getMonth()]} ${d.getDate()}`;
}
function greeting(d) {
  const h = d.getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}
function inchesToFtIn(inch) {
  let ft = Math.floor(inch / 12);
  let i = Math.round(inch - ft * 12);
  if (i === 12) { ft += 1; i = 0; }
  return `${ft}′${i}″`;
}

// BMI = 703 * lb / in^2
function bmiOf(lb, inch) { return 703 * lb / (inch * inch); }

const BMI_BANDS = [
  { key: 'Underweight', min: 0,    max: 18.5, color: '#60a5fa' },
  { key: 'Healthy',     min: 18.5, max: 25,   color: '#34d399' },
  { key: 'Overweight',  min: 25,   max: 30,   color: '#fbbf24' },
  { key: 'Obese',       min: 30,   max: 99,   color: '#fb7185' },
];
function bandFor(bmi) {
  return BMI_BANDS.find(b => bmi >= b.min && bmi < b.max) || BMI_BANDS[BMI_BANDS.length - 1];
}
// healthy weight range (lb) for a given height in inches
function healthyRange(inch) {
  return { lo: 18.5 * inch * inch / 703, hi: 24.9 * inch * inch / 703 };
}
// ideal/standard height (inches) for a weight at BMI 22
function idealHeight(lb) {
  return Math.sqrt(703 * lb / 22);
}

Object.assign(window, {
  WW_WEEKDAYS, WW_MONTHS, fmtStatus, fmtClock, fmtDate, greeting,
  inchesToFtIn, bmiOf, BMI_BANDS, bandFor, healthyRange, idealHeight,
});
