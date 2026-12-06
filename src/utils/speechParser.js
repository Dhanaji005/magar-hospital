const DEVANAGARI_DIGITS = {
  '०': '0',
  '१': '1',
  '२': '2',
  '३': '3',
  '४': '4',
  '५': '5',
  '६': '6',
  '७': '7',
  '८': '8',
  '९': '9',
};

const NUMBER_WORDS = {
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  fifteen: 15,
  thirty: 30,
  ek: 1,
  do: 2,
  teen: 3,
  char: 4,
  paanch: 5,
  pach: 5,
  saat: 7,
  das: 10,
  एक: 1,
  दोन: 2,
  तीन: 3,
  चार: 4,
  पाच: 5,
  सहा: 6,
  सात: 7,
  आठ: 8,
  नऊ: 9,
  दहा: 10,
  पंधरा: 15,
  तीस: 30,
  शंभर: 100,
  दीडशे: 150,
  दोनशे: 200,
  अडीचशे: 250,
  तीनशे: 300,
  चारशे: 400,
  पाचशे: 500,
  सहाशे: 600,
  सातशे: 700,
  आठशे: 800,
  नऊशे: 900,
  हजार: 1000,
};

const MARATHI_DIGITS = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];

export function toMarathiDigits(numStr) {
  return String(numStr).replace(/\d/g, (d) => MARATHI_DIGITS[Number(d)] || d);
}

const DOSAGE_WORDS = {
  1: '१ गोळी',
  2: '२ गोळ्या',
  3: '३ गोळ्या',
  4: '४ गोळ्या',
  5: '५ गोळ्या',
  6: '६ गोळ्या',
  7: '७ गोळ्या',
  8: '८ गोळ्या',
  9: '९ गोळ्या',
  10: '१० गोळ्या',
};

export function normalizeDigits(text) {
  return text.replace(/[०-९]/g, (d) => DEVANAGARI_DIGITS[d] || d);
}

/**
 * English voice input parser for Magar Hospital:
 * Medicine/tablet names remain in English, while all dosage, frequency,
 * timing, and duration instructions are output in Marathi.
 * Supports English, Hinglish (e.g. "1 goli", "subah shaam", "5 din"),
 * and Marathi-transliterated words.
 */
export function parsePrescriptionSpeech(rawText) {
  const text = normalizeDigits(rawText || '').trim();
  const lower = text.toLowerCase();

  const result = {
    dosage: '',
    frequency: '',
    timing: '',
    duration: '',
    consultationFees: '',
  };

  if (!text) return result;

  // 1. Timing -> Always Marathi
  if (
    text.includes('जेवणापूर्वी') ||
    text.includes('उपाशीपोटी') ||
    lower.includes('before food') ||
    lower.includes('before meal') ||
    lower.includes('empty stomach') ||
    lower.includes('khane se pehle') ||
    lower.includes('khane ke pehle') ||
    lower.includes('jevanapurvi') ||
    lower.includes('jevan purvi') ||
    lower.includes('upashipoti')
  ) {
    result.timing = 'जेवणापूर्वी';
  } else if (
    text.includes('जेवणासोबत') ||
    lower.includes('with food') ||
    lower.includes('with meal') ||
    lower.includes('khane ke sath') ||
    lower.includes('khane ke saath') ||
    lower.includes('jevanasobat')
  ) {
    result.timing = 'जेवणासोबत';
  } else if (
    text.includes('जेवणानंतर') ||
    text.includes('जेवण झाल्यावर') ||
    lower.includes('after food') ||
    lower.includes('after meal') ||
    lower.includes('khane ke baad') ||
    lower.includes('khane ke bad') ||
    lower.includes('jevananantar') ||
    lower.includes('jevan nantar')
  ) {
    result.timing = 'जेवणानंतर';
  }

  // 2. Frequency -> Always Marathi
  if (
    text.includes('तीन वेळा') ||
    text.includes('सकाळ दुपार संध्याकाळ') ||
    text.includes('सकाळ-दुपार-संध्याकाळ') ||
    text.includes('1-1-1') ||
    lower.includes('thrice') ||
    lower.includes('three times') ||
    lower.includes('teen baar') ||
    lower.includes('teen vela') ||
    lower.includes('subah dopahar shaam') ||
    lower.includes('sakal dupar sandhyakal')
  ) {
    result.frequency = 'सकाळ-दुपार-संध्याकाळ (1-1-1)';
  } else if (
    text.includes('दोन वेळा') ||
    text.includes('सकाळ संध्याकाळ') ||
    text.includes('सकाळ-संध्याकाळ') ||
    text.includes('1-0-1') ||
    lower.includes('twice') ||
    lower.includes('two times') ||
    lower.includes('do baar') ||
    lower.includes('don vela') ||
    lower.includes('subah shaam') ||
    lower.includes('subah sham') ||
    lower.includes('sakal sandhyakal') ||
    lower.includes('morning and evening') ||
    lower.includes('morning evening')
  ) {
    result.frequency = 'सकाळ-संध्याकाळ (1-0-1)';
  } else if (
    text.includes('रात्री') ||
    text.includes('0-0-1') ||
    lower.includes('night') ||
    lower.includes('bedtime') ||
    lower.includes('raat') ||
    lower.includes('ratri')
  ) {
    result.frequency = 'रात्री १ वेळा (0-0-1)';
  } else if (
    text.includes('एक वेळा') ||
    text.includes('सकाळी') ||
    text.includes('1-0-0') ||
    lower.includes('once') ||
    lower.includes('one time') ||
    lower.includes('ek baar') ||
    lower.includes('ek vela') ||
    lower.includes('sakali') ||
    lower.includes('subah') ||
    lower.includes('morning')
  ) {
    result.frequency = 'सकाळी १ वेळा (1-0-0)';
  } else if (
    text.includes('गरज') ||
    lower.includes('sos') ||
    lower.includes('as needed') ||
    lower.includes('garaj') ||
    lower.includes('zarurat')
  ) {
    result.frequency = 'गरज पडल्यास (SOS)';
  }

  // 3. Dosage -> Always Marathi (1 to 10 goli + half + ml/spoon)
  if (
    text.includes('अर्धी गोळी') ||
    lower.includes('half tablet') ||
    lower.includes('1/2 tablet') ||
    lower.includes('half goli') ||
    lower.includes('aadhi goli') ||
    lower.includes('ardhi goli')
  ) {
    result.dosage = 'अर्धी गोळी';
  } else {
    const goliDigitMatch = lower.match(/\b(10|[1-9])\s*(tablets?|tabs?|goli|golya|goliya)\b/i);
    if (goliDigitMatch) {
      const n = Number(goliDigitMatch[1]);
      if (DOSAGE_WORDS[n]) result.dosage = DOSAGE_WORDS[n];
    } else if (
      text.includes('एक गोळी') ||
      /\b(one|ek)\s*(tablet|tab|goli|goliya)\b/i.test(lower)
    ) {
      result.dosage = '१ गोळी';
    } else if (
      text.includes('दोन गोळ्या') ||
      /\b(two|do|don)\s*(tablets?|tabs?|goli|golya|goliya)\b/i.test(lower)
    ) {
      result.dosage = '२ गोळ्या';
    } else if (
      text.includes('तीन गोळ्या') ||
      /\b(three|teen)\s*(tablets?|tabs?|goli|golya|goliya)\b/i.test(lower)
    ) {
      result.dosage = '३ गोळ्या';
    } else if (
      text.includes('चमचा') ||
      lower.includes('ml') ||
      lower.includes('spoon') ||
      lower.includes('chamcha')
    ) {
      const mlMatch = text.match(/(\d+)\s*(ml|चमचा|चमचे|spoons?|chamch[ae])/i);
      if (mlMatch) {
        const unitLower = mlMatch[2].toLowerCase();
        const unit =
          unitLower.startsWith('spoon') || unitLower.startsWith('chamch')
            ? 'चमचा'
            : mlMatch[2];
        result.dosage = `${toMarathiDigits(mlMatch[1])} ${unit}`;
      }
    }
  }

  // 4. Duration -> Always Marathi
  const dayDigitMatch = text.match(
    /(\d+)\s*(दिवस|दिन|आठवडे|महिना|days?|din|divas|diwas|weeks?|hafte|aathavade|months?|mahine|mahina)/i
  );
  if (dayDigitMatch) {
    const num = toMarathiDigits(dayDigitMatch[1]);
    const unit = dayDigitMatch[2].toLowerCase();
    const marathiUnit =
      unit.startsWith('week') || unit === 'hafte' || unit === 'aathavade'
        ? dayDigitMatch[1] === '1'
          ? 'आठवडा'
          : 'आठवडे'
        : unit.startsWith('month') || unit === 'mahine' || unit === 'mahina'
          ? 'महिना'
          : unit.startsWith('day') ||
              unit === 'din' ||
              unit === 'divas' ||
              unit === 'diwas'
            ? 'दिवस'
            : dayDigitMatch[2];
    result.duration = `${num} ${marathiUnit}`;
  } else {
    for (const [word, val] of Object.entries(NUMBER_WORDS)) {
      if (
        val <= 30 &&
        (lower.includes(`${word} day`) ||
          lower.includes(`${word} din`) ||
          lower.includes(`${word} divas`) ||
          text.includes(`${word} दिवस`))
      ) {
        result.duration = `${toMarathiDigits(val)} दिवस`;
        break;
      }
    }
  }

  // 5. Consultation Fees
  const feeDigitMatch =
    text.match(/(?:फी|फिस|fee|fees|रुपये|rs\.?|₹)\s*[:-]?\s*(\d{2,5})/i) ||
    text.match(/(\d{2,5})\s*(?:रुपये|rs\.?|फी|फिस)/i);
  if (feeDigitMatch) {
    result.consultationFees = feeDigitMatch[1];
  } else {
    for (const [word, val] of Object.entries(NUMBER_WORDS)) {
      if (val >= 100 && text.includes(word)) {
        result.consultationFees = String(val);
        break;
      }
    }
  }

  return result;
}

const normalizePhonetic = (str) =>
  str
    .toLowerCase()
    .replace(/ph/g, 'f')
    .replace(/y/g, 'i')
    .replace(/ee|ea/g, 'i')
    .replace(/oo/g, 'u')
    .replace(/(.)\1+/g, '$1')
    .replace(/[^a-z0-9]/g, '');

/**
 * Matches medicine names from spoken/typed text against the medicine database,
 * tolerating common Web Speech API phonetic spelling variations.
 */
export function matchMedicinesFromSpeech(rawText, medicines) {
  const cleaned = (rawText || '').trim().toLowerCase();
  if (!cleaned || !Array.isArray(medicines) || medicines.length === 0) {
    return [];
  }

  const spokenWords = cleaned
    .split(/\s+/)
    .map((w) => w.replace(/[^a-z0-9]/g, ''))
    .filter((w) => w.length >= 4);
  const spokenPhoneticWords = spokenWords.map(normalizePhonetic);

  return medicines.filter((med) => {
    const nameLower = med.name.toLowerCase();
    const firstToken = nameLower.split(/\s+/)[0].replace(/[^a-z0-9]/g, '');
    if (cleaned.includes(nameLower)) return true;
    if (firstToken.length >= 4 && cleaned.includes(firstToken)) return true;

    const targetPhonetic = normalizePhonetic(firstToken);
    if (targetPhonetic.length >= 4) {
      return spokenPhoneticWords.some(
        (pw) =>
          pw === targetPhonetic ||
          (pw.length >= 5 && targetPhonetic.startsWith(pw.slice(0, 5))) ||
          (targetPhonetic.length >= 5 && pw.startsWith(targetPhonetic.slice(0, 5)))
      );
    }
    return false;
  });
}
