// Myanmar Calendar Utility Functions
// Based on Myanmar Calendar algorithms

// Myanmar month names
const MYANMAR_MONTHS = [
  'တန်ခူး', 'ကဆုန်', 'နယုန်', 'ဝါဆို', 'ဝါခေါင်', 'တော်သလင်း',
  'သီတင်းကျွတ်', 'တန်ဆောင်မုန်း', 'နတ်တော်', 'ပြာသို', 'တပို့တွဲ', 'တပေါင်း'
];

// Myanmar day names (Sunday = 0)
const MYANMAR_DAY_NAMES = ['တနင်္ဂနွေ', 'တနင်္လာ', 'အင်္ဂါ', 'ဗုဒ္ဓဟူး', 'ကြာသပတေး', 'သောကြာ', 'စနေ'];

// Myanmar numbers
const MYANMAR_NUMBERS = ['၀', '၁', '၂', '၃', '၄', '၅', '၆', '၇', '၈', '၉'];

// Moon phase names
const MOON_PHASES = ['လဆန်း', 'လပြည့်', 'လဆုတ်', 'လကွယ်'];

// Convert Arabic number to Myanmar number
export function toMyanmarNumber(num: number): string {
  return num.toString().split('').map(digit => MYANMAR_NUMBERS[parseInt(digit)]).join('');
}

// Julian Day Number from Western Date
function julianDayNumber(year: number, month: number, day: number): number {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  return day + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) - 32045;
}

// Myanmar Era start (year 0 = 638 CE)
const MYANMAR_ERA_START = 1954168.050623;

// Check if Myanmar year is a leap year (watat year - has 2nd Waso)
function isWatatYear(myYear: number): boolean {
  const excess = (myYear * 7 + 2) % 19;
  if (excess < 0) return false;
  const watat = excess < 11 ? excess < 5 : excess === 10 || excess === 16 || excess === 17;
  return watat;
}

// Check if Myanmar year is a big watat year (30 days in 2nd Waso instead of 29)
function isBigWatatYear(myYear: number): boolean {
  const ky = 4.312513 + 0.0000324 * myYear;
  const by = 4.31236;
  const excess = (myYear * 7 + 2) % 19;
  const ed = (ky - by) % 1;
  if (excess >= 12) return false;
  return ed >= 0.5;
}

// Get the number of days in Myanmar year (exported for potential future use)
export function daysInMyanmarYear(myYear: number): number {
  if (isWatatYear(myYear)) {
    return isBigWatatYear(myYear) ? 385 : 384;
  }
  return 354;
}

// Convert Julian Day to Myanmar Date
export function julianToMyanmar(jd: number): {
  year: number;
  month: number;
  monthName: string;
  day: number;
  moonPhase: string;
  fortnightDay: number;
} {
  // Myanmar year calculation
  let myYear = Math.floor((jd - MYANMAR_ERA_START - 100) / 365.2587565);
  
  // Adjust year
  while (true) {
    const yearStart = getMyanmarYearStart(myYear + 1);
    if (jd < yearStart) break;
    myYear++;
  }
  
  const yearStart = getMyanmarYearStart(myYear);
  let dayOfYear = Math.floor(jd - yearStart);
  
  // Determine month
  const isWatat = isWatatYear(myYear);
  const isBigWatat = isBigWatatYear(myYear);
  
  // Days in each month (regular year)
  const monthDays = [29, 30, 29, 30, 29, 30, 29, 30, 29, 30, 29, 30];
  
  // Adjust for watat year (extra Waso month)
  let months: number[] = [...monthDays];
  if (isWatat) {
    // Insert second Waso (month index 3)
    const secondWasoDays = isBigWatat ? 30 : 29;
    months = [29, 30, 29, 30, secondWasoDays, 29, 30, 29, 30, 29, 30, 29, 30];
  }
  
  let monthIndex = 0;
  let remainingDays = dayOfYear;
  
  for (let i = 0; i < months.length; i++) {
    if (remainingDays < months[i]) {
      monthIndex = i;
      break;
    }
    remainingDays -= months[i];
  }
  
  // Adjust month index for watat year
  let actualMonth = monthIndex;
  if (isWatat && monthIndex >= 4) {
    actualMonth = monthIndex - 1; // Account for extra Waso
  }
  if (actualMonth > 11) actualMonth = 11;
  
  // Calculate moon phase and fortnight day
  const dayInMonth = remainingDays + 1;
  let moonPhase: string;
  let fortnightDay: number;
  
  if (dayInMonth <= 15) {
    // Waxing moon (လဆန်း)
    moonPhase = MOON_PHASES[0];
    fortnightDay = dayInMonth;
    if (dayInMonth === 15) {
      moonPhase = MOON_PHASES[1]; // Full moon
    }
  } else {
    // Waning moon (လဆုတ်)
    moonPhase = MOON_PHASES[2];
    fortnightDay = dayInMonth - 15;
    const totalDays = months[monthIndex];
    if (dayInMonth === totalDays) {
      moonPhase = MOON_PHASES[3]; // New moon
      fortnightDay = totalDays - 15;
    }
  }
  
  return {
    year: myYear,
    month: actualMonth,
    monthName: MYANMAR_MONTHS[actualMonth],
    day: dayInMonth,
    moonPhase,
    fortnightDay
  };
}

// Get Julian Day of Myanmar New Year for given Myanmar year
function getMyanmarYearStart(myYear: number): number {
  // Thingyan calculation (Myanmar New Year)
  const ky = 4.312513 + 0.0000324 * myYear;
  const solarYear = 365.2587565;
  return MYANMAR_ERA_START + myYear * solarYear + ky;
}

// Convert Western Date to Myanmar Date
export function westernToMyanmar(date: Date): {
  year: number;
  month: number;
  monthName: string;
  day: number;
  moonPhase: string;
  fortnightDay: number;
  dayOfWeek: number;
  dayName: string;
} {
  const jd = julianDayNumber(date.getFullYear(), date.getMonth() + 1, date.getDate());
  const myDate = julianToMyanmar(jd);
  const dayOfWeek = date.getDay();
  
  return {
    ...myDate,
    dayOfWeek,
    dayName: MYANMAR_DAY_NAMES[dayOfWeek]
  };
}

// ရက်ရာဇာ (Auspicious Days) calculation
// Based on traditional Myanmar astrology
export function isYayarZa(date: Date): boolean {
  const dayOfWeek = date.getDay();
  const myDate = westernToMyanmar(date);
  const moonDay = myDate.fortnightDay;
  const isWaxing = myDate.moonPhase === 'လဆန်း' || myDate.moonPhase === 'လပြည့်';
  
  // Traditional ရက်ရာဇာ rules
  // Sunday with waxing 1, 4, 6, 9, 11, 14
  // Monday with waxing 1, 6, 11
  // Tuesday with waxing 1, 4, 11, 14
  // etc.
  
  const yayarzaDays: { [key: number]: number[] } = {
    0: [1, 4, 6, 9, 11, 14], // Sunday
    1: [1, 6, 11], // Monday
    2: [1, 4, 11, 14], // Tuesday
    3: [1, 6, 9, 11], // Wednesday
    4: [1, 4, 6, 9, 14], // Thursday
    5: [1, 4, 6, 11, 14], // Friday
    6: [1, 9, 11, 14] // Saturday
  };
  
  if (isWaxing && yayarzaDays[dayOfWeek]?.includes(moonDay)) {
    return true;
  }
  
  // Full moon day is generally auspicious
  if (myDate.moonPhase === 'လပြည့်') {
    return true;
  }
  
  return false;
}

// ပြဿဒါး (Inauspicious Days) calculation
export function isPyatthada(date: Date): boolean {
  const dayOfWeek = date.getDay();
  const myDate = westernToMyanmar(date);
  const moonDay = myDate.fortnightDay;
  const isWaning = myDate.moonPhase === 'လဆုတ်' || myDate.moonPhase === 'လကွယ်';
  
  // Traditional ပြဿဒါး rules
  // Certain combinations of weekday and moon phase
  
  // 8th waning and 8th waxing of certain days
  const pyatthadaDays: { [key: number]: number[] } = {
    0: [8, 12], // Sunday
    1: [8, 12], // Monday  
    2: [8, 4], // Tuesday
    3: [8, 12], // Wednesday
    4: [8, 4], // Thursday
    5: [8, 12], // Friday
    6: [8, 4] // Saturday
  };
  
  // Check for Sabbath eve (Uposatha) days which can be inauspicious for certain activities
  if (isWaning && pyatthadaDays[dayOfWeek]?.includes(moonDay)) {
    return true;
  }
  
  // New moon eve can be inauspicious
  if (myDate.moonPhase === 'လကွယ်') {
    return true;
  }
  
  return false;
}

// Get astrological status
export type AstrologicalStatus = 'auspicious' | 'inauspicious' | 'normal';

export function getAstrologicalStatus(date: Date): {
  status: AstrologicalStatus;
  label: string;
} {
  if (isYayarZa(date)) {
    return { status: 'auspicious', label: 'ရက်ရာဇာ' };
  }
  if (isPyatthada(date)) {
    return { status: 'inauspicious', label: 'ပြဿဒါး' };
  }
  return { status: 'normal', label: 'သာမန်' };
}

// Format full Myanmar date string
export function formatMyanmarDate(date: Date): string {
  const myDate = westernToMyanmar(date);
  const yearStr = toMyanmarNumber(myDate.year);
  const dayStr = toMyanmarNumber(myDate.fortnightDay);
  
  return `${yearStr}၊ ${myDate.monthName}${myDate.moonPhase} ${dayStr} ရက်`;
}

export { MYANMAR_DAY_NAMES, MYANMAR_MONTHS };
