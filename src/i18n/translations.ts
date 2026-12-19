export type Locale = 'en' | 'tr';

export interface Translations {
  brand: {
    subtitle: string;
    github: string;
  };
  tabs: {
    mindReader: string;
    mindReaderHint: string;
    crtLab: string;
    crtLabHint: string;
    cipherLab: string;
    cipherLabHint: string;
  };
  mindReader: {
    title: string;
    description: string;
    selectPreset: string;
    presets: {
      quick: { name: string; detail: string };
      classic: { name: string; detail: string };
      composite: { name: string; detail: string };
      master: { name: string; detail: string };
    };
    customModuli: string;
    customPlaceholder: string;
    applyCustom: string;
    customErrors: {
      empty: string;
      too_few: string;
      too_many: string;
      invalid_number: string;
      out_of_range: string;
      not_coprime: string;
      product_too_large: string;
    };
    rangePrompt: (max: number) => string;
    shuffleLabel: string;
    shuffleDesc: string;
    xrayLabel: string;
    xrayDesc: string;
    startButton: string;
    phaseTitle: (step: number, total: number, mod: number) => string;
    whichGroup: string;
    groupLabel: (index: number) => string;
    groupRemainderHint: (rem: number, mod: number) => string;
    selectGroup: string;
    back: string;
    restart: string;
    candidatesRemaining: (count: number, total: number) => string;
    revealedLabel: string;
    howItWorked: string;
    replayElimination: string;
    stepOf: (step: number, total: number) => string;
    allCandidates: string;
    playAgain: string;
    openInSolver: string;
    liveEliminationTitle: string;
    gridTooLargeHint: (total: number, count: number) => string;
    eliminated: string;
    survivor: string;
    targetNumber: string;
    stepPreview: (step: number, mod: number) => string;
    remainingSuffix: string;
    moreCandidates: (extra: number) => string;
  };
  formula: {
    title: string;
    generalTitle: string;
    coprimeBadge: string;
    generalBadge: string;
    systemLabel: string;
    productLabel: string;
    lcmLabel: string;
    termHeader: {
      eq: string;
      partial: string;
      inverse: string;
      contribution: string;
    };
    rawSumLabel: string;
    finalResultLabel: string;
    verificationLabel: string;
    euclidToggle: string;
    mergeStepLabel: (step: number) => string;
    mergeConsistent: string;
    mergeInconsistent: string;
  };
  crtLab: {
    title: string;
    description: string;
    equationsTitle: string;
    addEquation: string;
    loadExample: string;
    examples: {
      classic: string;
      sunTzu: string;
      nonCoprimeValid: string;
      nonCoprimeConflict: string;
    };
    remainderCol: string;
    modulusCol: string;
    remove: string;
    solveStatus: {
      unique: string;
      general: string;
      inconsistent: string;
      invalid: string;
    };
    inconsistentHint: (gcd: string, diff: string) => string;
    invalidHint: string;
    nonCoprimeWarning: string;
    nextSolutions: string;
    gridPreviewTitle: string;
    gridPreviewHidden: string;
    residueExplanation: string;
  };
  cipherLab: {
    title: string;
    description: string;
    conceptNote: string;
    inputMode: {
      number: string;
      text: string;
    };
    secretLabel: string;
    secretNumberPlaceholder: string;
    secretTextPlaceholder: string;
    secretTextLimit: string;
    thresholdLabel: string;
    totalSharesLabel: string;
    generateButton: string;
    parametersTitle: string;
    basePrimeLabel: string;
    maskAlphaLabel: string;
    liftedSecretLabel: string;
    securityConditionLabel: string;
    securityConditionMet: string;
    sharesTitle: string;
    sharesSubtitle: (k: number, n: number) => string;
    shareCardTitle: (id: number) => string;
    selectedBadge: string;
    clickToToggle: string;
    selectAll: string;
    clearSelection: string;
    reconstructionTitle: string;
    selectedCount: (selected: number, threshold: number) => string;
    statusUnlocked: string;
    statusLocked: string;
    statusEmpty: string;
    crtResultLabel: string;
    recoveredModPLabel: string;
    decodedTextLabel: string;
    insufficientExplanation: string;
    sufficientExplanation: string;
    invalidSecretError: string;
  };
  footer: {
    builtWith: string;
    license: string;
  };
}

export const TRANSLATIONS: Record<Locale, Translations> = {
  en: {
    brand: {
      subtitle: 'CRT Visualizer & Cipher Lab',
      github: 'GitHub',
    },
    tabs: {
      mindReader: 'Mind Reader',
      mindReaderHint: 'Interactive game & live X-Ray elimination',
      crtLab: 'CRT Lab',
      crtLabHint: 'General congruence solver & Extended Euclid',
      cipherLab: 'Cipher Lab',
      cipherLabHint: 'Asmuth-Bloom threshold secret sharing',
    },
    mindReader: {
      title: 'Mathematical Mind Reader',
      description:
        'Pick a secret number in your head. By answering which group contains it for a few coprime moduli, the Chinese Remainder Theorem uniquely pinpoints your number.',
      selectPreset: 'Number Space & Moduli',
      presets: {
        quick: { name: 'Quick', detail: 'mod 3, 5 → 0–14' },
        classic: { name: 'Classic', detail: 'mod 3, 5, 7 → 0–104' },
        composite: { name: 'Composite Coprime', detail: 'mod 4, 5, 7 → 0–139' },
        master: { name: 'Master', detail: 'mod 3, 5, 7, 11 → 0–1,154' },
      },
      customModuli: 'Custom pairwise-coprime moduli (e.g. 3, 5, 8)',
      customPlaceholder: '3, 5, 8',
      applyCustom: 'Apply',
      customErrors: {
        empty: 'Enter at least 2 moduli.',
        too_few: 'Enter at least 2 moduli.',
        too_many: 'Use at most 5 moduli for playable card sizes.',
        invalid_number: 'Use positive integers separated by commas or spaces.',
        out_of_range: 'Each modulus must be between 2 and 13.',
        not_coprime: 'Moduli must be pairwise coprime (gcd = 1 for every pair).',
        product_too_large: 'Product of moduli must not exceed 2,000.',
      },
      rangePrompt: (max) => `Think of any integer between 0 and ${max - 1}.`,
      shuffleLabel: 'Magician Mode (Shuffle)',
      shuffleDesc: 'Randomizes card layouts so modular patterns stay hidden.',
      xrayLabel: 'Live X-Ray Grid',
      xrayDesc: 'Watch candidates get eliminated in real time during play.',
      startButton: 'Start Mind Reading',
      phaseTitle: (step, total, mod) => `Phase ${step} of ${total} · Modulo ${mod}`,
      whichGroup: 'Which card contains your secret number?',
      groupLabel: (index) => `Card ${index + 1}`,
      groupRemainderHint: (rem, mod) => `x ≡ ${rem} (mod ${mod})`,
      selectGroup: 'My number is here',
      back: 'Back',
      restart: 'Reset',
      candidatesRemaining: (count, total) => `${count} / ${total} candidates left`,
      revealedLabel: 'Your secret number is',
      howItWorked: 'How CRT Pinpointed Your Number',
      replayElimination: 'Replay Elimination',
      stepOf: (step, total) => `After Step ${step}/${total}`,
      allCandidates: 'Initial Space',
      playAgain: 'Play Again',
      openInSolver: 'Inspect in CRT Lab',
      liveEliminationTitle: 'Candidate Elimination Grid',
      gridTooLargeHint: (total, count) =>
        `Space has ${total.toLocaleString()} integers — showing surviving candidates (${count} left).`,
      eliminated: 'Eliminated',
      survivor: 'Surviving candidate',
      targetNumber: 'Unique solution',
      stepPreview: (step, mod) => `Step ${step}: mod ${mod}`,
      remainingSuffix: 'left',
      moreCandidates: (extra) => `+${extra} more`,
    },
    formula: {
      title: 'Constructive CRT Breakdown',
      generalTitle: 'Generalized CRT Breakdown',
      coprimeBadge: 'Pairwise Coprime',
      generalBadge: 'Non-Coprime (LCM Merge)',
      systemLabel: 'Congruence System',
      productLabel: 'Combined Modulus M',
      lcmLabel: 'Combined Modulus LCM',
      termHeader: {
        eq: 'Congruence',
        partial: 'Partial Mᵢ = M / mᵢ',
        inverse: 'Inverse yᵢ (Mᵢ·yᵢ ≡ 1)',
        contribution: 'Term aᵢ·Mᵢ·yᵢ',
      },
      rawSumLabel: 'Weighted Sum',
      finalResultLabel: 'Unique Solution',
      verificationLabel: 'Verification',
      euclidToggle: 'Extended Euclidean steps',
      mergeStepLabel: (step) => `Merge #${step}`,
      mergeConsistent: 'Consistent',
      mergeInconsistent: 'Contradiction',
    },
    crtLab: {
      title: 'CRT Congruence Solver',
      description:
        'Solve arbitrary systems of simultaneous congruences with arbitrary-precision BigInt math, pairwise coprimality diagnostics, Extended Euclidean steps, and generalized LCM merging.',
      equationsTitle: 'System of Congruences',
      addEquation: 'Add Equation',
      loadExample: 'Presets:',
      examples: {
        classic: 'Classic (3, 5, 7)',
        sunTzu: 'Sunzi 3rd c.',
        nonCoprimeValid: 'Non-coprime (Valid)',
        nonCoprimeConflict: 'Inconsistent',
      },
      remainderCol: 'Remainder (aᵢ)',
      modulusCol: 'Modulus (mᵢ)',
      remove: 'Remove equation',
      solveStatus: {
        unique: 'Unique solution modulo M',
        general: 'Consistent generalized CRT solution modulo LCM',
        inconsistent: 'No solution — inconsistent congruences',
        invalid: 'Enter valid integers (moduli must be ≥ 1)',
      },
      inconsistentHint: (g, diff) =>
        `Because gcd = ${g} does not divide the remainder difference (${diff}), no integer can satisfy both equations simultaneously.`,
      invalidHint: 'Please enter valid integers for remainders and positive integers for moduli.',
      nonCoprimeWarning:
        'Moduli are not pairwise coprime. Switching automatically to Generalized CRT via iterative LCM merging.',
      nextSolutions: 'First 6 non-negative solutions (x + k·M)',
      gridPreviewTitle: 'Residue Intersection Grid',
      gridPreviewHidden:
        'Visual grid is shown for combined moduli M ≤ 225. All BigInt calculations above remain exact.',
      residueExplanation:
        'Click or hover over any congruence row to inspect how each constraint partitions the space.',
    },
    cipherLab: {
      title: 'Asmuth-Bloom Secret Sharing',
      description:
        'A real-world cryptographic application of the Chinese Remainder Theorem: split a secret into n modular shares such that any k shares reconstruct the secret, while k−1 shares reveal nothing.',
      conceptNote:
        'The secret S is masked as S′ = S + α·p using a random α and prime p > S, then reduced modulo distinct primes m₁ < … < mₙ. With fewer than k shares, CRT lands in the wrong residue ring and S′ mod p is meaningless.',
      inputMode: {
        number: 'Integer Secret',
        text: 'Short Text (≤ 6 chars)',
      },
      secretLabel: 'Secret to Protect',
      secretNumberPlaceholder: 'e.g. 4209',
      secretTextPlaceholder: 'e.g. CIPHER',
      secretTextLimit: 'Encoded as UTF-8 BigInt (up to 6 ASCII characters).',
      thresholdLabel: 'Threshold (k)',
      totalSharesLabel: 'Total Shares (n)',
      generateButton: 'Generate Shares',
      parametersTitle: 'Cryptographic Parameters',
      basePrimeLabel: 'Base Prime (p)',
      maskAlphaLabel: 'Random Mask (α)',
      liftedSecretLabel: 'Lifted Secret (S′ = S + α·p)',
      securityConditionLabel: 'Asmuth-Bloom Inequality',
      securityConditionMet: 'Verified: ∏(smallest k) > p · ∏(largest k−1)',
      sharesTitle: 'Distributed Shares',
      sharesSubtitle: (k, n) =>
        `Toggle shares below to test reconstruction. Select at least ${k} of ${n} shares to unlock the secret.`,
      shareCardTitle: (id) => `Share #${id}`,
      selectedBadge: 'Active',
      clickToToggle: 'Click to toggle',
      selectAll: 'Select all',
      clearSelection: 'Clear',
      reconstructionTitle: 'Live CRT Reconstruction',
      selectedCount: (selected, threshold) =>
        `${selected} selected (need ${threshold})`,
      statusUnlocked: 'Threshold met — secret unlocked',
      statusLocked: 'Below threshold — CRT yields false decoy',
      statusEmpty: 'Select shares on the left to reconstruct',
      crtResultLabel: 'CRT Result S′ (mod ∏mᵢ)',
      recoveredModPLabel: 'Candidate S = S′ mod p',
      decodedTextLabel: 'Decoded Text',
      insufficientExplanation:
        'Notice that CRT still computes a unique integer modulo the smaller product, but because ∏mᵢ < S′, taking mod p produces a completely different decoy value!',
      sufficientExplanation:
        'Because the product of the chosen k moduli exceeds S′, CRT recovers the exact lifted secret S′, and S′ mod p reveals the true secret.',
      invalidSecretError: 'Enter a valid non-negative integer (up to 15 digits) or 1–6 characters of text.',
    },
    footer: {
      builtWith: 'Chinese Remainder Theorem Interactive Laboratory',
      license: 'MIT License',
    },
  },
  tr: {
    brand: {
      subtitle: 'ÇKT Görselleştirici & Şifre Laboratuvarı',
      github: 'GitHub',
    },
    tabs: {
      mindReader: 'Akıl Okuyucu',
      mindReaderHint: 'İnteraktif oyun & canlı X-Ray eleme',
      crtLab: 'ÇKT Laboratuvarı',
      crtLabHint: 'Genel denklem çözücü & Genişletilmiş Öklid',
      cipherLab: 'Şifre Laboratuvarı',
      cipherLabHint: 'Asmuth-Bloom eşikli gizli paylaşım',
    },
    mindReader: {
      title: 'Matematiksel Akıl Okuyucu',
      description:
        'Aklından bir sayı tut. Aralarında asal birkaç modül için sayının hangi kartta olduğunu seçtiğinde, Çin Kalan Teoremi sayını tek hamlede ortaya çıkarır.',
      selectPreset: 'Sayı Uzayı & Modüller',
      presets: {
        quick: { name: 'Hızlı', detail: 'mod 3, 5 → 0–14' },
        classic: { name: 'Klasik', detail: 'mod 3, 5, 7 → 0–104' },
        composite: { name: 'Bileşik Asal Çift', detail: 'mod 4, 5, 7 → 0–139' },
        master: { name: 'Usta', detail: 'mod 3, 5, 7, 11 → 0–1.154' },
      },
      customModuli: 'Özel aralarında asal modüller (örn. 3, 5, 8)',
      customPlaceholder: '3, 5, 8',
      applyCustom: 'Uygula',
      customErrors: {
        empty: 'En az 2 modül girin.',
        too_few: 'En az 2 modül girin.',
        too_many: 'Kartların okunaklı kalması için en fazla 5 modül kullanın.',
        invalid_number: 'Virgül veya boşlukla ayrılmış pozitif tam sayılar girin.',
        out_of_range: 'Her modül 2 ile 13 arasında olmalıdır.',
        not_coprime: 'Modüller ikişer ikişer aralarında asal olmalıdır (EBOB = 1).',
        product_too_large: 'Modüllerin çarpımı 2.000’i geçmemelidir.',
      },
      rangePrompt: (max) => `0 ile ${max - 1} arasında bir tam sayı tut.`,
      shuffleLabel: 'Sihirbaz Modu (Karıştır)',
      shuffleDesc: 'Kartlardaki sayıları karıştırarak modüler düzeni gizler.',
      xrayLabel: 'Canlı X-Ray Izgarası',
      xrayDesc: 'Oyun sırasında elenen aday sayıları gerçek zamanlı izle.',
      startButton: 'Akıl Okumayı Başlat',
      phaseTitle: (step, total, mod) => `Aşama ${step} / ${total} · Mod ${mod}`,
      whichGroup: 'Aklındaki sayı hangi kartta yer alıyor?',
      groupLabel: (index) => `Kart ${index + 1}`,
      groupRemainderHint: (rem, mod) => `x ≡ ${rem} (mod ${mod})`,
      selectGroup: 'Sayım burada',
      back: 'Geri',
      restart: 'Sıfırla',
      candidatesRemaining: (count, total) => `${count} / ${total} aday kaldı`,
      revealedLabel: 'Aklındaki sayı',
      howItWorked: 'Çin Kalan Teoremi Sayını Nasıl Buldu?',
      replayElimination: 'Elemeyi Tekrar İzle',
      stepOf: (step, total) => `${step}/${total}. Adım Sonrası`,
      allCandidates: 'Başlangıç Uzayı',
      playAgain: 'Tekrar Oyna',
      openInSolver: 'ÇKT Laboratuvarında İncele',
      liveEliminationTitle: 'Aday Eleme Izgarası',
      gridTooLargeHint: (total, count) =>
        `Uzay ${total.toLocaleString()} tam sayıdan oluşuyor — hayatta kalan adaylar gösteriliyor (${count} kaldı).`,
      eliminated: 'Elendi',
      survivor: 'Kalan aday',
      targetNumber: 'Tek çözüm',
      stepPreview: (step, mod) => `Adım ${step}: mod ${mod}`,
      remainingSuffix: 'kaldı',
      moreCandidates: (extra) => `+${extra} daha`,
    },
    formula: {
      title: 'Yapıcı ÇKT Çözüm Açılımı',
      generalTitle: 'Genelleştirilmiş ÇKT Çözüm Açılımı',
      coprimeBadge: 'Aralarında Asal',
      generalBadge: 'Aralarında Asal Değil (EKOK Birleştirme)',
      systemLabel: 'Denklem Sistemi',
      productLabel: 'Birleşik Modül M',
      lcmLabel: 'Birleşik Modül EKOK',
      termHeader: {
        eq: 'Denklik',
        partial: 'Kısmi Mᵢ = M / mᵢ',
        inverse: 'Ters yᵢ (Mᵢ·yᵢ ≡ 1)',
        contribution: 'Terim aᵢ·Mᵢ·yᵢ',
      },
      rawSumLabel: 'Ağırlıklı Toplam',
      finalResultLabel: 'Benzersiz Çözüm',
      verificationLabel: 'Doğrulama',
      euclidToggle: 'Genişletilmiş Öklid adımları',
      mergeStepLabel: (step) => `Birleştirme #${step}`,
      mergeConsistent: 'Tutarlı',
      mergeInconsistent: 'Çelişki',
    },
    crtLab: {
      title: 'ÇKT Denklik Çözücü',
      description:
        'BigInt hassasiyetiyle herhangi bir modüler denklik sistemini çöz, aralarında asallık kontrolü yap, Genişletilmiş Öklid adımlarını ve EKOK birleştirmesini incele.',
      equationsTitle: 'Denklik Sistemi',
      addEquation: 'Denklem Ekle',
      loadExample: 'Örnekler:',
      examples: {
        classic: 'Klasik (3, 5, 7)',
        sunTzu: 'Sunzi (3. yy)',
        nonCoprimeValid: 'Ortak Bölenli (Çözümlü)',
        nonCoprimeConflict: 'Çelişkili',
      },
      remainderCol: 'Kalan (aᵢ)',
      modulusCol: 'Modül (mᵢ)',
      remove: 'Denklemi kaldır',
      solveStatus: {
        unique: 'Mod M üzerinde benzersiz çözüm',
        general: 'EKOK üzerinde tutarlı genelleştirilmiş ÇKT çözümü',
        inconsistent: 'Çözüm yok — çelişkili denklikler',
        invalid: 'Geçerli tam sayılar girin (modüller ≥ 1 olmalı)',
      },
      inconsistentHint: (g, diff) =>
        `EBOB = ${g} değeri kalanlar farkını (${diff}) tam bölmediği için iki denkliği aynı anda sağlayan bir tam sayı yoktur.`,
      invalidHint: 'Lütfen kalanlar için tam sayı, modüller için pozitif tam sayı girin.',
      nonCoprimeWarning:
        'Modüller ikişer ikişer aralarında asal değil. Otomatik olarak EKOK tabanlı Genelleştirilmiş ÇKT yöntemine geçildi.',
      nextSolutions: 'İlk 6 negatif olmayan çözüm (x + k·M)',
      gridPreviewTitle: 'Kalan Kesişim Izgarası',
      gridPreviewHidden:
        'Görsel ızgara birleşik modül M ≤ 225 için gösterilir. Yukarıdaki tüm BigInt hesaplamaları tam hassasiyetlidir.',
      residueExplanation:
        'Her kısıtın sayı uzayını nasıl böldüğünü görmek için satırları değiştirebilirsin.',
    },
    cipherLab: {
      title: 'Asmuth-Bloom Gizli Paylaşım',
      description:
        'Çin Kalan Teoremi’nin gerçek bir kriptografi uygulaması: bir sırrı n modüler parçaya böl; herhangi k parça sırrı açsın, k−1 parça ise hiçbir ipucu vermesin.',
      conceptNote:
        'Sır S, rastgele α ve p > S asalıyla S′ = S + α·p şeklinde maskelenir ve farklı m₁ < … < mₙ asallarına göre kalanları dağıtılır. k’dan az parça seçildiğinde ÇKT yanlış modül halkasına düşer ve S′ mod p anlamsız bir sayı üretir.',
      inputMode: {
        number: 'Tam Sayı Sır',
        text: 'Kısa Metin (≤ 6 karakter)',
      },
      secretLabel: 'Korunacak Sır',
      secretNumberPlaceholder: 'örn. 4209',
      secretTextPlaceholder: 'örn. CIPHER',
      secretTextLimit: 'UTF-8 BigInt olarak kodlanır (en fazla 6 ASCII karakter).',
      thresholdLabel: 'Eşik Değer (k)',
      totalSharesLabel: 'Toplam Pay (n)',
      generateButton: 'Payları Üret',
      parametersTitle: 'Kriptografik Parametreler',
      basePrimeLabel: 'Taban Asal (p)',
      maskAlphaLabel: 'Rastgele Maske (α)',
      liftedSecretLabel: 'Maskeli Sır (S′ = S + α·p)',
      securityConditionLabel: 'Asmuth-Bloom Koşulu',
      securityConditionMet: 'Doğrulandı: ∏(en küçük k) > p · ∏(en büyük k−1)',
      sharesTitle: 'Dağıtılmış Paylar',
      sharesSubtitle: (k, n) =>
        `Birleştirmeyi denemek için aşağıdaki payları aç/kapa. Sırrı çözmek için ${n} paydan en az ${k} tanesini seç.`,
      shareCardTitle: (id) => `Pay #${id}`,
      selectedBadge: 'Seçili',
      clickToToggle: 'Seçmek için tıkla',
      selectAll: 'Tümünü seç',
      clearSelection: 'Temizle',
      reconstructionTitle: 'Canlı ÇKT Geri Birleştirme',
      selectedCount: (selected, threshold) =>
        `${selected} seçili (en az ${threshold} gerekli)`,
      statusUnlocked: 'Eşik sağlandı — sır çözüldü',
      statusLocked: 'Eşik altında — ÇKT sahte sonuç üretiyor',
      statusEmpty: 'Birleştirmek için soldan pay seçin',
      crtResultLabel: 'ÇKT Sonucu S′ (mod ∏mᵢ)',
      recoveredModPLabel: 'Aday Sır S = S′ mod p',
      decodedTextLabel: 'Çözülen Metin',
      insufficientExplanation:
        'Dikkat: ÇKT daha küçük çarpıma göre hâlâ benzersiz bir sayı buluyor, ancak ∏mᵢ < S′ olduğu için mod p alındığında gerçek sırdan tamamen farklı bir sahte değer çıkıyor!',
      sufficientExplanation:
        'Seçilen k modülün çarpımı S′ değerini aştığı için ÇKT maskeli sırrı tam olarak geri kurar ve S′ mod p gerçek sırrı açığa çıkarır.',
      invalidSecretError: 'Geçerli bir negatif olmayan tam sayı (en fazla 15 hane) veya 1–6 karakter metin girin.',
    },
    footer: {
      builtWith: 'Çin Kalan Teoremi İnteraktif Laboratuvarı',
      license: 'MIT Lisansı',
    },
  },
};
