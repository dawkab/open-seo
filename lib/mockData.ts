export const overview = {
  clientName: 'Pracownia Nova',
  period: 'Sierpień 2026',
  metrics: [
    { label: 'Ruch organiczny', value: '2 481', change: '+21%', hint: 'vs poprzedni miesiąc' },
    { label: 'Konwersje', value: '94', change: '+31%', hint: 'formularze, telefony i e-mail' },
    { label: 'Współczynnik konwersji', value: '3,8%', change: '+0,6 pp', hint: 'z ruchu organicznego' },
    { label: 'Frazy w TOP 10', value: '74', change: '+12', hint: 'monitorowane słowa kluczowe' }
  ],
  goal: { label: 'Cel miesięczny: konwersje', current: 94, target: 110 },
  monthly: [
    { month: 'Mar', traffic: 1510, conversions: 47 },
    { month: 'Kwi', traffic: 1620, conversions: 52 },
    { month: 'Maj', traffic: 1810, conversions: 59 },
    { month: 'Cze', traffic: 1945, conversions: 66 },
    { month: 'Lip', traffic: 2051, conversions: 72 },
    { month: 'Sie', traffic: 2481, conversions: 94 }
  ],
  conversionBreakdown: [
    { label: 'Wysłane formularze', value: 57 },
    { label: 'Kliknięcia telefonu', value: 31 },
    { label: 'Kliknięcia e-mail', value: 6 }
  ],
  landingPages: [
    { page: '/projektowanie-wnetrz', clicks: 441, change: '+32%', conversions: 17 },
    { page: '/kuchnie-na-wymiar', clicks: 318, change: '+11%', conversions: 12 },
    { page: '/architekt-wnetrz-szczecin', clicks: 286, change: '+24%', conversions: 10 },
    { page: '/realizacje', clicks: 219, change: '+7%', conversions: 8 }
  ],
  work: [
    'Optymalizacja strony usługowej „Projektowanie wnętrz”',
    'Rozbudowa linkowania wewnętrznego',
    'Publikacja 3 nowych artykułów',
    'Poprawa danych strukturalnych FAQ'
  ]
}
