export type Locale = 'en' | 'tr';

export interface Translations {
  brand: {
    github: string;
  };
  mindReader: {
    badge: string;
    heroTitle: string;
    heroSubtitle: (max: number, steps: number) => string;
    startButton: string;
    rangeLabel: string;
    shuffleToggle: string;
    stepBadge: (step: number, total: number) => string;
    whichCard: string;
    cardLabel: (index: number) => string;
    selectCard: string;
    back: string;
    restart: string;
    readingMind: string;
    revealedLabel: string;
    playAgain: string;
    howDidItWork: string;
    hideExplanation: string;
    explanationSummary: (steps: number, moduliText: string, max: number) => string;
    replayElimination: string;
    stepOf: (step: number, total: number) => string;
    allCandidates: string;
    liveEliminationTitle: string;
    candidatesRemaining: (count: number, total: number) => string;
    gridTooLargeHint: (total: number, count: number) => string;
    eliminated: string;
    survivor: string;
    targetNumber: string;
    moreCandidates: (extra: number) => string;
  };
  formula: {
    title: string;
    generalTitle: string;
    coprimeBadge: string;
    generalBadge: string;
    productLabel: string;
    termHeader: {
      eq: string;
      partial: string;
      inverse: string;
      contribution: string;
    };
    rawSumLabel: string;
    verificationLabel: string;
    euclidToggle: string;
    mergeStepLabel: (step: number) => string;
    mergeConsistent: string;
    mergeInconsistent: string;
  };
  footer: {
    tagline: string;
  };
}

export const TRANSLATIONS: Record<Locale, Translations> = {
  en: {
    brand: {
      github: 'GitHub',
    },
    mindReader: {
      badge: 'Chinese Remainder Theorem',
      heroTitle: 'Think of a number.',
      heroSubtitle: (max, steps) =>
        `Pick any integer between 0 and ${max - 1} in your head. Don't type it — I will reveal it in ${steps} quick steps.`,
      startButton: 'I Have One',
      rangeLabel: 'Range',
      shuffleToggle: 'Shuffle cards',
      stepBadge: (step, total) => `Step ${step} of ${total}`,
      whichCard: 'Which card contains your number?',
      cardLabel: (index) => `Card ${index + 1}`,
      selectCard: 'My number is here',
      back: 'Back',
      restart: 'Start over',
      readingMind: 'Reading your mind...',
      revealedLabel: 'Your number is',
      playAgain: 'Play Again',
      howDidItWork: 'How did you know?',
      hideExplanation: 'Hide the math',
      explanationSummary: (steps, moduliText, max) =>
        `It looks like magic, but each card silently asked for your number's remainder modulo ${moduliText}. By the Chinese Remainder Theorem, there is only one integer between 0 and ${max - 1} that matches all ${steps} remainders simultaneously.`,
      replayElimination: 'Replay elimination',
      stepOf: (step, total) => `Step ${step}/${total}`,
      allCandidates: 'Start',
      liveEliminationTitle: 'How the possibilities narrowed down',
      candidatesRemaining: (count, total) => `${count} / ${total} left`,
      gridTooLargeHint: (total, count) =>
        `Space has ${total.toLocaleString()} numbers — showing surviving candidates (${count} left).`,
      eliminated: 'Eliminated',
      survivor: 'Remaining',
      targetNumber: 'Your number',
      moreCandidates: (extra) => `+${extra} more`,
    },
    formula: {
      title: 'The Exact Formula Behind the Trick',
      generalTitle: 'Generalized CRT Breakdown',
      coprimeBadge: 'Pairwise Coprime',
      generalBadge: 'Generalized CRT',
      productLabel: 'Combined Modulus M',
      termHeader: {
        eq: 'Congruence',
        partial: 'Mᵢ = M / mᵢ',
        inverse: 'Inverse yᵢ',
        contribution: 'Term aᵢ·Mᵢ·yᵢ',
      },
      rawSumLabel: 'Formula',
      verificationLabel: 'Check',
      euclidToggle: 'Extended Euclidean steps',
      mergeStepLabel: (step) => `Merge #${step}`,
      mergeConsistent: 'Consistent',
      mergeInconsistent: 'Contradiction',
    },
    footer: {
      tagline: 'Chinese Remainder Theorem · MIT License',
    },
  },
  tr: {
    brand: {
      github: 'GitHub',
    },
    mindReader: {
      badge: 'Çin Kalan Teoremi',
      heroTitle: 'Aklından bir sayı tut.',
      heroSubtitle: (max, steps) =>
        `0 ile ${max - 1} arasında bir tam sayı seç ve hiçbir yere yazma — ${steps} kısa adımda sayını bileceğim.`,
      startButton: 'Hazırım, Başla',
      rangeLabel: 'Aralık',
      shuffleToggle: 'Kartları karıştır',
      stepBadge: (step, total) => `Adım ${step} / ${total}`,
      whichCard: 'Aklındaki sayı hangi kartta?',
      cardLabel: (index) => `Kart ${index + 1}`,
      selectCard: 'Sayım burada',
      back: 'Geri',
      restart: 'Baştan başla',
      readingMind: 'Zihnin okunuyor...',
      revealedLabel: 'Aklındaki sayı',
      playAgain: 'Tekrar Oyna',
      howDidItWork: 'Nasıl bildin?',
      hideExplanation: 'Matematiği gizle',
      explanationSummary: (steps, moduliText, max) =>
        `Sihir gibi görünse de her kart aslında sayının ${moduliText} ile bölümünden kalanını sessizce sordu. Çin Kalan Teoremi’ne göre 0 ile ${max - 1} arasında bu ${steps} kalana aynı anda sahip yalnızca tek bir sayı vardır.`,
      replayElimination: 'Elemeyi tekrar oynat',
      stepOf: (step, total) => `${step}/${total}. Adım`,
      allCandidates: 'Başlangıç',
      liveEliminationTitle: 'Olasılıklar tek sayıya nasıl daraldı?',
      candidatesRemaining: (count, total) => `${count} / ${total} kaldı`,
      gridTooLargeHint: (total, count) =>
        `Toplam ${total.toLocaleString()} sayı — kalan adaylar gösteriliyor (${count} kaldı).`,
      eliminated: 'Elendi',
      survivor: 'Kalan',
      targetNumber: 'Senin sayın',
      moreCandidates: (extra) => `+${extra} daha`,
    },
    formula: {
      title: 'Numaranın Arkasındaki Formül',
      generalTitle: 'Genelleştirilmiş ÇKT Açılımı',
      coprimeBadge: 'Aralarında Asal',
      generalBadge: 'Genelleştirilmiş ÇKT',
      productLabel: 'Birleşik Modül M',
      termHeader: {
        eq: 'Denklik',
        partial: 'Mᵢ = M / mᵢ',
        inverse: 'Ters yᵢ',
        contribution: 'Terim aᵢ·Mᵢ·yᵢ',
      },
      rawSumLabel: 'Formül',
      verificationLabel: 'Kontrol',
      euclidToggle: 'Genişletilmiş Öklid adımları',
      mergeStepLabel: (step) => `Birleştirme #${step}`,
      mergeConsistent: 'Tutarlı',
      mergeInconsistent: 'Çelişki',
    },
    footer: {
      tagline: 'Çin Kalan Teoremi · MIT Lisansı',
    },
  },
};
