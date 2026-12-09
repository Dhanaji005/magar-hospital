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
  don: 2,
  teen: 3,
  char: 4,
  paanch: 5,
  pach: 5,
  saat: 7,
  aath: 8,
  nau: 9,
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
  पन्नास: 50,
  शंभर: 100,
  एकशे: 100,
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
  एकहजार: 1000,
};

const MARATHI_DIGITS = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];

export function toMarathiDigits(numStr) {
  return String(numStr).replace(/\d/g, (d) => MARATHI_DIGITS[Number(d)] || d);
}

const DOSAGE_WORDS_MR = {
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

const DOSAGE_WORDS_EN = {
  1: '1 Tablet',
  2: '2 Tablets',
  3: '3 Tablets',
  4: '4 Tablets',
  5: '5 Tablets',
  6: '6 Tablets',
  7: '7 Tablets',
  8: '8 Tablets',
  9: '9 Tablets',
  10: '10 Tablets',
};

const MARATHI_MEDICINE_ALIASES = {
  पॅरासिटामॉल: 'paracetamol',
  पॅरासिटेमॉल: 'paracetamol',
  पॅरासेटामॉल: 'paracetamol',
  क्रोसिन: 'paracetamol',
  डोलो: 'paracetamol',
  अमोक्सिसिलिन: 'amoxicillin',
  अझिथ्रोमायसिन: 'azithromycin',
  पॅन्टोप्राझोल: 'pantoprazole',
  पँटोप्राझोल: 'pantoprazole',
  सेटिरिझिन: 'cetirizine',
  सिटिझिन: 'cetirizine',
  मेटफॉर्मिन: 'metformin',
  अम्लोडिपिन: 'amlodipine',
  इबुप्रोफेन: 'ibuprofen',
  ओमेप्राझोल: 'omeprazole',
  सेफिक्झिम: 'cefixime',
  डायक्लोफेनॅक: 'diclofenac',
  ऑन्डेन्सेट्रॉन: 'ondansetron',
};

export function normalizeDigits(text) {
  return text.replace(/[०-९]/g, (d) => DEVANAGARI_DIGITS[d] || d);
}

/**
 * Parses spoken/manual text into either Marathi ('mr') or English ('en')
 * prescription instructions + numeric consultation fee.
 */
export function parsePrescriptionSpeech(rawText, langMode = 'mr') {
  const text = normalizeDigits(rawText || '').trim();
  const lower = text.toLowerCase();
  const isEn = langMode === 'en';

  const result = {
    dosage: '',
    frequency: '',
    timing: '',
    duration: '',
    consultationFees: '',
  };

  if (!text) return result;

  // 1. Timing
  if (
    text.includes('उपाशीपोटी') ||
    text.includes('उपाशी पोटी') ||
    lower.includes('empty stomach') ||
    lower.includes('upashipoti')
  ) {
    result.timing = isEn ? 'Empty Stomach' : 'उपाशीपोटी';
  } else if (
    text.includes('जेवणापूर्वी') ||
    text.includes('जेवणा आधी') ||
    lower.includes('before food') ||
    lower.includes('before meal') ||
    lower.includes('khane se pehle') ||
    lower.includes('khane ke pehle') ||
    lower.includes('jevanapurvi') ||
    lower.includes('jevan purvi')
  ) {
    result.timing = isEn ? 'Before Food' : 'जेवणापूर्वी';
  } else if (
    text.includes('जेवणासोबत') ||
    text.includes('जेवतांना') ||
    lower.includes('with food') ||
    lower.includes('with meal') ||
    lower.includes('khane ke sath') ||
    lower.includes('khane ke saath') ||
    lower.includes('jevanasobat')
  ) {
    result.timing = isEn ? 'With Food' : 'जेवणासोबत';
  } else if (
    text.includes('जेवणानंतर') ||
    text.includes('जेवण झाल्यावर') ||
    text.includes('जेवल्यानंतर') ||
    lower.includes('after food') ||
    lower.includes('after meal') ||
    lower.includes('khane ke baad') ||
    lower.includes('khane ke bad') ||
    lower.includes('jevananantar') ||
    lower.includes('jevan nantar')
  ) {
    result.timing = isEn ? 'After Food' : 'जेवणानंतर';
  } else if (
    text.includes('झोपण्यापूर्वी') ||
    lower.includes('before sleep') ||
    lower.includes('bedtime')
  ) {
    result.timing = isEn ? 'Before Sleep' : 'झोपण्यापूर्वी';
  }

  // 2. Frequency
  if (
    text.includes('तीन वेळा') ||
    text.includes('३ वेळा') ||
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
    result.frequency = isEn
      ? '1-1-1 (Thrice daily)'
      : 'सकाळ-दुपार-संध्याकाळ (1-1-1)';
  } else if (
    text.includes('दोन वेळा') ||
    text.includes('२ वेळा') ||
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
    result.frequency = isEn
      ? '1-0-1 (Twice daily)'
      : 'सकाळ-संध्याकाळ (1-0-1)';
  } else if (
    text.includes('रात्री') ||
    text.includes('0-0-1') ||
    lower.includes('night') ||
    lower.includes('raat') ||
    lower.includes('ratri')
  ) {
    result.frequency = isEn ? '0-0-1 (At night)' : 'रात्री १ वेळा (0-0-1)';
  } else if (
    text.includes('दुपारी') ||
    text.includes('0-1-0') ||
    lower.includes('afternoon') ||
    lower.includes('dupari')
  ) {
    result.frequency = isEn ? '0-1-0 (Afternoon)' : 'दुपारी १ वेळा (0-1-0)';
  } else if (
    text.includes('एक वेळा') ||
    text.includes('१ वेळा') ||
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
    result.frequency = isEn ? '1-0-0 (Once daily)' : 'सकाळी १ वेळा (1-0-0)';
  } else if (
    text.includes('गरज') ||
    lower.includes('sos') ||
    lower.includes('as needed') ||
    lower.includes('garaj') ||
    lower.includes('zarurat')
  ) {
    result.frequency = isEn ? 'SOS (As needed)' : 'गरज पडल्यास (SOS)';
  }

  // 3. Dosage
  const dosageTable = isEn ? DOSAGE_WORDS_EN : DOSAGE_WORDS_MR;
  if (
    text.includes('अर्धी गोळी') ||
    text.includes('अर्धी') ||
    lower.includes('half tablet') ||
    lower.includes('1/2 tablet') ||
    lower.includes('half goli') ||
    lower.includes('aadhi goli') ||
    lower.includes('ardhi goli')
  ) {
    result.dosage = isEn ? '1/2 Tablet' : 'अर्धी गोळी';
  } else {
    const goliDigitMatch = text.match(
      /(?:^|\s)(10|[1-9])\s*(?:tablets?|tabs?|capsules?|caps?|goliya|golya|goli|gori|गोळ्या|गोळी|गोलीया|गोली)(?=\s|$|[.,])/i
    );
    if (goliDigitMatch) {
      const n = Number(goliDigitMatch[1]);
      if (dosageTable[n]) result.dosage = dosageTable[n];
    } else {
      const wordMatch = text.match(
        /(?:^|\s)(one|two|three|four|five|six|seven|eight|nine|ten|ek|do|don|teen|char|paanch|pach|saat|aath|nau|das|एक|दोन|तीन|चार|पाच|सहा|सात|आठ|नऊ|दहा)\s*(?:tablets?|tabs?|capsules?|caps?|goliya|golya|goli|gori|गोळ्या|गोळी|गोलीया|गोली)(?=\s|$|[.,])/i
      );
      if (wordMatch) {
        const w = wordMatch[1].toLowerCase();
        const n = NUMBER_WORDS[w] ?? NUMBER_WORDS[wordMatch[1]];
        if (n && dosageTable[n]) {
          result.dosage = dosageTable[n];
        }
      } else if (
        /\b(?:a|ak|egg)\s*(?:tablet|tab|goli|goliya|gori)\b/i.test(lower)
      ) {
        result.dosage = isEn ? '1 Tablet' : '१ गोळी';
      } else if (
        text.includes('चमचा') ||
        text.includes('चमचे') ||
        lower.includes('ml') ||
        lower.includes('spoon') ||
        lower.includes('chamcha')
      ) {
        const mlMatch = text.match(/(\d+)\s*(ml|चमचा|चमचे|spoons?|chamch[ae])/i);
        if (mlMatch) {
          const unitLower = mlMatch[2].toLowerCase();
          if (isEn) {
            const unit =
              unitLower.startsWith('spoon') ||
              unitLower.startsWith('chamch') ||
              mlMatch[2] === 'चमचा' ||
              mlMatch[2] === 'चमचे'
                ? Number(mlMatch[1]) === 1
                  ? 'Spoon'
                  : 'Spoons'
                : 'ml';
            result.dosage = `${mlMatch[1]} ${unit}`;
          } else {
            const unit =
              unitLower.startsWith('spoon') || unitLower.startsWith('chamch')
                ? 'चमचा'
                : mlMatch[2];
            result.dosage = `${toMarathiDigits(mlMatch[1])} ${unit}`;
          }
        }
      }
    }
  }

  // 4. Duration
  const dayDigitMatch = text.match(
    /(\d+)\s*(दिवस|दिन|आठवडे|आठवडा|महिना|महिने|days?|din|divas|diwas|weeks?|hafte|aathavade|months?|mahine|mahina)/i
  );
  if (dayDigitMatch) {
    const rawNum = dayDigitMatch[1];
    const unit = dayDigitMatch[2].toLowerCase();
    const isWeek =
      unit.startsWith('week') ||
      unit === 'hafte' ||
      unit === 'aathavade' ||
      unit === 'आठवडे' ||
      unit === 'आठवडा';
    const isMonth =
      unit.startsWith('month') ||
      unit === 'mahine' ||
      unit === 'mahina' ||
      unit === 'महिना' ||
      unit === 'महिने';

    if (isEn) {
      const enUnit = isWeek
        ? rawNum === '1'
          ? 'Week'
          : 'Weeks'
        : isMonth
          ? rawNum === '1'
            ? 'Month'
            : 'Months'
          : rawNum === '1'
            ? 'Day'
            : 'Days';
      result.duration = `${rawNum} ${enUnit}`;
    } else {
      const mrUnit = isWeek
        ? rawNum === '1'
          ? 'आठवडा'
          : 'आठवडे'
        : isMonth
          ? 'महिना'
          : 'दिवस';
      result.duration = `${toMarathiDigits(rawNum)} ${mrUnit}`;
    }
  } else {
    for (const [word, val] of Object.entries(NUMBER_WORDS)) {
      if (
        val <= 30 &&
        (lower.includes(`${word} day`) ||
          lower.includes(`${word} din`) ||
          lower.includes(`${word} divas`) ||
          text.includes(`${word} दिवस`))
      ) {
        result.duration = isEn
          ? `${val} ${val === 1 ? 'Day' : 'Days'}`
          : `${toMarathiDigits(val)} दिवस`;
        break;
      }
    }
  }

  // 5. Consultation Fees
  const feeDigitMatch =
    text.match(
      /(?:फी|फिस|पेमेंट|पैसे|रुपये|fee|fees|payment|rs\.?|₹)\s*[:-]?\s*(\d{2,5})/i
    ) ||
    text.match(/(\d{2,5})\s*(?:रुपये|rs\.?|फी|फिस|पेमेंट)/i);
  if (feeDigitMatch) {
    result.consultationFees = feeDigitMatch[1];
  } else {
    for (const [word, val] of Object.entries(NUMBER_WORDS)) {
      if (val >= 50 && text.includes(word)) {
        result.consultationFees = String(val);
        break;
      }
    }
    if (!result.consultationFees) {
      const standaloneFee = text.match(
        /\b(50|100|150|200|250|300|350|400|450|500|600|700|750|800|900|1000|1200|1500|2000)\b/
      );
      if (standaloneFee) {
        result.consultationFees = standaloneFee[1];
      }
    }
  }

  return result;
}

const DEVANAGARI_TO_LATIN = {
  अ: 'a', आ: 'a', इ: 'i', ई: 'i', उ: 'u', ऊ: 'u', ए: 'e', ऐ: 'ai', ओ: 'o', औ: 'au',
  'ा': 'a', 'ि': 'i', 'ी': 'i', 'ु': 'u', 'ू': 'u', 'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au', 'ॅ': 'e', 'ॉ': 'o', 'ं': 'n', 'ः': 'h', '्': '',
  क: 'k', ख: 'kh', ग: 'g', घ: 'gh', च: 'ch', छ: 'chh', ज: 'j', झ: 'jh',
  ट: 't', ठ: 'th', ड: 'd', ढ: 'dh', ण: 'n', त: 't', थ: 'th', द: 'd', ध: 'dh', न: 'n',
  प: 'p', फ: 'f', ब: 'b', भ: 'bh', म: 'm', य: 'y', र: 'r', ल: 'l', व: 'v',
  श: 'sh', ष: 'sh', स: 's', ह: 'h', ळ: 'l', क्ष: 'ksh', ज्ञ: 'gny',
  '़': '',
};

const transliterateDevanagari = (str) =>
  Array.from(str)
    .map((ch) => (DEVANAGARI_TO_LATIN[ch] !== undefined ? DEVANAGARI_TO_LATIN[ch] : ch))
    .join('');

const normalizePhonetic = (str) =>
  transliterateDevanagari(str)
    .toLowerCase()
    .replace(/ph/g, 'f')
    .replace(/c(?=[eiy])/g, 's')
    .replace(/c/g, 'k')
    .replace(/z/g, 's')
    .replace(/w/g, 'v')
    .replace(/y/g, 'i')
    .replace(/ee|ea/g, 'i')
    .replace(/oo/g, 'u')
    .replace(/(.)\1+/g, '$1')
    .replace(/[^a-z0-9]/g, '');

const consonantSkeleton = (str) =>
  normalizePhonetic(str).replace(/[aeiou]/g, '');

export function matchMedicinesFromSpeech(rawText, medicines) {
  const cleaned = (rawText || '').trim().toLowerCase();
  if (!cleaned || !Array.isArray(medicines) || medicines.length === 0) {
    return [];
  }

  let expandedText = `${cleaned} ${transliterateDevanagari(cleaned)}`;
  for (const [marathiWord, englishName] of Object.entries(
    MARATHI_MEDICINE_ALIASES
  )) {
    if (cleaned.includes(marathiWord)) {
      expandedText += ` ${englishName}`;
    }
  }

  const spokenWords = expandedText
    .split(/\s+/)
    .map((w) => w.replace(/[^a-z0-9\u0900-\u097F]/g, ''))
    .filter((w) => w.length >= 4);
  const spokenPhonetics = spokenWords.map(normalizePhonetic).filter((w) => w.length >= 4);
  const spokenConsonants = spokenWords.map(consonantSkeleton).filter((w) => w.length >= 3);

  return medicines.filter((med) => {
    const nameLower = med.name.toLowerCase();
    const firstToken = nameLower.split(/\s+/)[0].replace(/[^a-z0-9]/g, '');
    if (expandedText.includes(nameLower)) return true;
    if (firstToken.length >= 4 && expandedText.includes(firstToken)) return true;

    const targetPhonetic = normalizePhonetic(firstToken);
    const targetConsonants = consonantSkeleton(firstToken);

    if (targetPhonetic.length >= 4) {
      if (
        spokenPhonetics.some(
          (pw) =>
            pw === targetPhonetic ||
            (pw.length >= 5 && targetPhonetic.startsWith(pw.slice(0, 5))) ||
            (targetPhonetic.length >= 5 && pw.startsWith(targetPhonetic.slice(0, 5)))
        )
      ) {
        return true;
      }
    }

    if (targetConsonants.length >= 4) {
      return spokenConsonants.some(
        (sc) =>
          sc === targetConsonants ||
          sc.includes(targetConsonants.slice(0, 4)) ||
          (sc.length >= 4 && targetConsonants.includes(sc.slice(0, 4)))
      );
    }

    return false;
  });
}

export function formatCleanMedicalSummary(
  matchedMedicines,
  parsed,
  langMode = 'mr'
) {
  const parts = [];
  if (matchedMedicines.length > 0) {
    parts.push(matchedMedicines[0].name);
  }
  if (parsed.dosage) parts.push(parsed.dosage);
  if (parsed.frequency) parts.push(parsed.frequency);
  if (parsed.timing) parts.push(parsed.timing);
  if (parsed.duration) parts.push(parsed.duration);
  if (parsed.consultationFees) {
    parts.push(
      langMode === 'en'
        ? `Fee: ₹${parsed.consultationFees}`
        : `फी: ₹${toMarathiDigits(parsed.consultationFees)}`
    );
  }
  return parts.join(' • ');
}
