// Authentic ÖSD Zertifikat B2 — Lesen: Aufgabe 3 & Aufgabe 4 Practice Tests
// Aufgabe 3: Cut right margin (max. 3 Buchstaben per line, examples a-c + 10 items = 5 Punkte)
// Aufgabe 4: Open 1-word cloze (no word bank, example 0 + 10 items = 5 Punkte)

const OSD_AUFGABE_3 = [
  {
    id: 'a3_t1',
    title: 'Test 1: Arbeiten im Homeoffice',
    subtitle: 'Zeitungsartikel • 10 Lücken (max. 3 Buchstaben)',
    topicAr: 'العمل عن بُعد من المنزل',
    timeMin: 15,
    instruction: 'Am rechten Rand dieses Artikels wurden die letzten Buchstaben abgeschnitten. Ergänzen Sie maximal 3 Buchstaben pro Zeile.',
    headline: 'Flexibel arbeiten: Chancen und Grenzen des Homeoffice',
    lines: [
      { type: 'example', label: 'a', stem: 'Immer mehr Unternehmen bieten ihren Mitarbeitern die Möglichk', answer: 'eit', fullWord: 'Möglichkeit', nextStart: 'an, zumindest teilweise von zu Hause aus zu arbeiten.' },
      { type: 'example', label: 'b', stem: 'Für viele Berufstätige ist dies eine große Erleichter', answer: 'ung', fullWord: 'Erleichterung', nextStart: 'im Alltag, da der tägliche Arbeitsweg komplett entfällt.' },
      { type: 'example', label: 'c', stem: 'Dadurch sparen sie nicht nur wertvolle Zeit, sond', answer: 'ern', fullWord: 'sondern', nextStart: 'reduzieren gleichzeitig auch ihre Fahrtkosten deutlich.' },

      {
        type: 'item', num: 1,
        stem: 'Allerdings eignet sich diese Arbeitsform nicht f',
        accept: ['ür'],
        fullWord: 'für',
        hintAr: 'حرف جر يأتي مع الفعل sich eignen (يصلح لـ).',
        explainAr: 'الفعل sich eignen يأتي دائماً مع حرف الجر für + Akkusativ.'
      },
      {
        type: 'item', num: 2,
        stem: 'jeden Beruf und jede Persönlichkeit. Wer zu Hau',
        accept: ['se'],
        fullWord: 'Hause',
        hintAr: 'تعبير شائع يعني "في المنزل" (zu ...).',
        explainAr: 'التعبير الثابت هو zu Hause (أو zuhause)، وينقصه حرفان: se.'
      },
      {
        type: 'item', num: 3,
        stem: 'arbeitet, muss sich besonders gut auf seine Aufgab',
        accept: ['en'],
        fullWord: 'Aufgaben',
        hintAr: 'جمع كلمة Aufgabe (مهمة).',
        explainAr: 'بعد seine يأتي الجمع Aufgaben (المهام)، والنهاية الناقصة هي en.'
      },
      {
        type: 'item', num: 4,
        stem: 'konzentrieren können. Ohne feste Bürozeiten fällt ',
        accept: ['es'],
        fullWord: 'es',
        hintAr: 'ضمير غير شخصي مع الفعل schwerfallen (يَصعب).',
        explainAr: 'التعبير هو: es fällt vielen Menschen schwer — الكلمة الناقصة هي es.'
      },
      {
        type: 'item', num: 5,
        stem: 'vielen Menschen schwer, eine klare Grenze zwisch',
        accept: ['en'],
        fullWord: 'zwischen',
        hintAr: 'حرف جر يعني "بين".',
        explainAr: 'حرف الجر zwischen (بين العمل والحياة الخاصة) ينقصه en.'
      },
      {
        type: 'item', num: 6,
        stem: 'Beruf und Privatleben zu ziehen. Oft prüfen sie n',
        accept: ['och'],
        fullWord: 'noch',
        hintAr: 'ظرف زمان يعني "لا يزال / حتى" (في المساء أيضاً).',
        explainAr: 'الكلمة noch (حتى في وقت متأخر من المساء) تنقصها 3 أحرف: och.'
      },
      {
        type: 'item', num: 7,
        stem: 'spät am Abend berufliche E-Mails. Experten weis',
        accept: ['en'],
        fullWord: 'weisen',
        hintAr: 'تصريف الفعل hinweisen (يشير إلى) مع الجمع Experten.',
        explainAr: 'الفعل المنفصل hinweisen مع الجمع (Experten) يصبح weisen ... hin.'
      },
      {
        type: 'item', num: 8,
        stem: 'deshalb darauf hin, dass regelmäßige Pausen wicht',
        accept: ['ig'],
        fullWord: 'wichtig',
        hintAr: 'صفة تعني "مهم".',
        explainAr: 'الصفة wichtig (مهم) تنقصها النهاية ig.'
      },
      {
        type: 'item', num: 9,
        stem: 'sind. Außerdem sollte man auf den persönlichen Konta',
        accept: ['kt'],
        fullWord: 'Kontakt',
        hintAr: 'اسم يعني "التواصل / الاتصال".',
        explainAr: 'الكلمة Kontakt (التواصل الشخصي مع الزملاء) ينقصها kt.'
      },
      {
        type: 'item', num: 10,
        stem: 'zu den Kolleginnen und Kollegen nicht ganz verzich',
        accept: ['ten'],
        fullWord: 'verzichten',
        hintAr: 'فعل يعني "يستغني عن" (يأتي مع auf).',
        explainAr: 'الفعل في المصدر بعد sollte هو verzichten (يستغني عن)، والنهاية الناقصة ten.'
      },
      { type: 'tail', text: 'Nur mit einer guten Balance bleibt man langfristig motiviert.' }
    ]
  },
  {
    id: 'a3_t2',
    title: 'Test 2: Nachhaltiges Reisen',
    subtitle: 'Magazinartikel • 10 Lücken (max. 3 Buchstaben)',
    topicAr: 'السفر المستدام والصديق للبيئة',
    timeMin: 15,
    instruction: 'Am rechten Rand dieses Artikels wurden die letzten Buchstaben abgeschnitten. Ergänzen Sie maximal 3 Buchstaben pro Zeile.',
    headline: 'Mit dem Nachtzug quer durch Europa',
    lines: [
      { type: 'example', label: 'a', stem: 'Das Bewusstsein für den Klimaschutz wächst stet', answer: 'ig', fullWord: 'stetig', nextStart: 'und verändert auch das Reiseverhalten vieler Menschen.' },
      { type: 'example', label: 'b', stem: 'Statt für kurze Strecken das Flugzeug zu nehm', answer: 'en', fullWord: 'nehmen', nextStart: 'entscheiden sich immer mehr Urlauber für die Bahn.' },
      { type: 'example', label: 'c', stem: 'Besonders Nachtzüge erleben derzeit ein ech', answer: 'tes', fullWord: 'echtes', nextStart: 'Comeback auf vielen europäischen Strecken.' },

      {
        type: 'item', num: 1,
        stem: 'Abends steigt man entspannt in Wien oder Berl',
        accept: ['in'],
        fullWord: 'Berlin',
        hintAr: 'عاصمة ألمانيا.',
        explainAr: 'اسم المدينة Berlin ينقصه حرفان: in.'
      },
      {
        type: 'item', num: 2,
        stem: 'ein und wacht am nächsten Morgen mitten im Zent',
        accept: ['rum'],
        fullWord: 'Zentrum',
        hintAr: 'اسم يعني "وسط المدينة / المركز".',
        explainAr: 'كلمة Zentrum (المركز) ينقصها rum.'
      },
      {
        type: 'item', num: 3,
        stem: 'von Paris, Rom oder Amsterdam auf. Man spart sich d',
        accept: ['ie'],
        fullWord: 'die',
        hintAr: 'أداة تعريف مؤنثة قبل lange Anfahrt (الوصول للمطار).',
        explainAr: 'الاسم التالي Anfahrt مؤنث (die Anfahrt)، والأداة المناسبة هي die.'
      },
      {
        type: 'item', num: 4,
        stem: 'lange Anfahrt zum Flughafen sowie strenge Gepä',
        accept: ['ck'],
        fullWord: 'Gepäck',
        hintAr: 'جزء أول من كلمة مركبة: "قواعد الأمتعة" (Gepäck-).',
        explainAr: 'كلمة Gepäck (أمتعة) تتصل بالسطر التالي -kontrollen، وينقصها ck.'
      },
      {
        type: 'item', num: 5,
        stem: 'kontrollen. Dennoch beschweren sich manche Gäs',
        accept: ['te'],
        fullWord: 'Gäste',
        hintAr: 'جمع كلمة Gast (ضيف / نزيل).',
        explainAr: 'جمع Gast هو Gäste (الضيوف/المسافرون)، والنهاية الناقصة te.'
      },
      {
        type: 'item', num: 6,
        stem: 'über die vergleichsweise hohen Ticketpreise. Wer fr',
        accept: ['üh'],
        fullWord: 'früh',
        hintAr: 'عكس spät (مبكراً).',
        explainAr: 'الكلمة früh (مبكراً) ينقصها üh.'
      },
      {
        type: 'item', num: 7,
        stem: 'genug bucht, kann jedoch sehr günstige Tick',
        accept: ['ets'],
        fullWord: 'Tickets',
        hintAr: 'جمع Ticket (تذاكر).',
        explainAr: 'جمع Ticket هو Tickets (تذاكر رخيصة)، والنهاية الناقصة ets.'
      },
      {
        type: 'item', num: 8,
        stem: 'finden. Umweltverbände plädieren daher f',
        accept: ['ür'],
        fullWord: 'für',
        hintAr: 'حرف الجر مع الفعل plädieren (يدعو إلى / يؤيد).',
        explainAr: 'الفعل plädieren يأخذ دائماً حرف الجر für + Akkusativ.'
      },
      {
        type: 'item', num: 9,
        stem: 'einen schnelleren Ausbau des europäischen Schien',
        accept: ['en'],
        fullWord: 'Schienennetzes',
        hintAr: 'جمع Schiene (سكة حديد) في كلمة مركبة.',
        explainAr: 'كلمة Schienen- (السكك الحديدية) تتصل بـ netzes في السطر التالي، والنهاية en.'
      },
      {
        type: 'item', num: 10,
        stem: 'netzes, damit Bahnreisen noch attraktiver werd',
        accept: ['en'],
        fullWord: 'werden',
        hintAr: 'فعل مساعد في صيغة الجمع (تصبح أكثر جاذبية).',
        explainAr: 'في الجملة الجانبية بعد damit مع الفاعل الجمع Bahnreisen يصبح الفعل werden.'
      },
      { type: 'tail', text: 'So lässt sich die Urlaubsfreude gut mit Klimaschutz verbinden.' }
    ]
  },
  {
    id: 'a3_t3',
    title: 'Test 3: Lebenslanges Lernen',
    subtitle: 'Fachartikel • 10 Lücken (max. 3 Buchstaben)',
    topicAr: 'التعلم مدى الحياة وتطوير المهارات',
    timeMin: 15,
    instruction: 'Am rechten Rand dieses Artikels wurden die letzten Buchstaben abgeschnitten. Ergänzen Sie maximal 3 Buchstaben pro Zeile.',
    headline: 'Warum Weiterbildung heute unverzichtbar ist',
    lines: [
      { type: 'example', label: 'a', stem: 'Die Arbeitswelt verändert sich durch neue Technologi', answer: 'en', fullWord: 'Technologien', nextStart: 'schneller als jemals zuvor in der Geschichte.' },
      { type: 'example', label: 'b', stem: 'Wissen, das man während der Ausbildung erwor', answer: 'ben', fullWord: 'erworben', nextStart: 'hat, reicht heute oft nicht mehr für das ganze Berufsleben.' },
      { type: 'example', label: 'c', stem: 'Deshalb gewinnt lebenslanges Lernen stark a', answer: 'n', fullWord: 'an', nextStart: 'Bedeutung für Arbeitnehmer aller Altersgruppen.' },

      {
        type: 'item', num: 1,
        stem: 'Viele Kurse richten sich gezielt an Berufstät',
        accept: ['ige'],
        fullWord: 'Berufstätige',
        hintAr: 'اسم جمع يعني "العاملون / أصحاب المهن".',
        explainAr: 'الكلمة Berufstätige (العاملون) تنقصها 3 أحرف: ige.'
      },
      {
        type: 'item', num: 2,
        stem: 'und finden abends oder am Wochenende st',
        accept: ['att'],
        fullWord: 'statt',
        hintAr: 'الجزء المنفصل من الفعل stattfinden (ينعقد / يقام).',
        explainAr: 'الفعل المنفصل stattfinden (يُقام) يحتاج الجزء att في نهاية الجملة.'
      },
      {
        type: 'item', num: 3,
        stem: 'Besonders beliebt sind Online-Seminare, da s',
        accept: ['ie'],
        fullWord: 'sie',
        hintAr: 'ضمير جمع يعود على Online-Seminare.',
        explainAr: 'الضمير العائد على الجمع Online-Seminare هو sie.'
      },
      {
        type: 'item', num: 4,
        stem: 'zeitlich flexibel genutzt werden können. Man kann s',
        accept: ['ich'],
        fullWord: 'sich',
        hintAr: 'ضمير انعكاسي مع الفعل sich informieren über.',
        explainAr: 'الفعل sich informieren (يستعلم) انعكاسي ويحتاج الضمير sich.'
      },
      {
        type: 'item', num: 5,
        stem: 'vorab genau über die Inhalte und Kosten informier',
        accept: ['en'],
        fullWord: 'informieren',
        hintAr: 'المصدر من الفعل informieren بعد الفعل الناقص kann.',
        explainAr: 'بعد الفعل الناقص kann يأتي المصدر الكامل informieren، والنهاية en.'
      },
      {
        type: 'item', num: 6,
        stem: 'Oft übernehmen Arbeitgeber sogar einen Teil d',
        accept: ['er'],
        fullWord: 'der',
        hintAr: 'أداة تعريف في حالة المضاف إليه الجمع (Genitiv Plural) قبل Gebühren.',
        explainAr: 'بعد einen Teil يأتي Genitiv Plural: der Gebühren (جزء من الرسوم).'
      },
      {
        type: 'item', num: 7,
        stem: 'Gebühren, wenn die Fortbildung auf den aktuel',
        accept: ['len'],
        fullWord: 'aktuellen',
        hintAr: 'نهاية الصفة aktuell قبل اسم مذكر في Akkusativ (den ... Beruf).',
        explainAr: 'مع الأداة den (Akkusativ مذكر) تأخذ الصفة النهاية -en: aktuellen.'
      },
      {
        type: 'item', num: 8,
        stem: 'Beruf abzielt. Wer über zusätzliche Qualifikation',
        accept: ['en'],
        fullWord: 'Qualifikationen',
        hintAr: 'جمع كلمة Qualifikation (مؤهل).',
        explainAr: 'الجمع من Qualifikation هو Qualifikationen، والنهاية الناقصة en.'
      },
      {
        type: 'item', num: 9,
        stem: 'verfügt, hat deutlich bessere Chancen, sich u',
        accept: ['m'],
        fullWord: 'um',
        hintAr: 'حرف الجر مع الفعل sich bewerben (يتقدم بطلب لوظيفة).',
        explainAr: 'الفعل sich bewerben يأخذ دائماً حرف الجر um + Akkusativ.'
      },
      {
        type: 'item', num: 10,
        stem: 'eine verantwortungsvolle Position zu bewerb',
        accept: ['en'],
        fullWord: 'bewerben',
        hintAr: 'المصدر بعد zu للفعل bewerben.',
        explainAr: 'بعد zu يأتي الفعل في المصدر: bewerben، والنهاية الناقصة en.'
      },
      { type: 'tail', text: 'Neugier und Lernbereitschaft bleiben somit der beste Schlüssel zum Erfolg.' }
    ]
  }
];

// Clean up any shadowed keys on object literals in JS — ensure every item has single clean properties
const OSD_AUFGABE_4 = [
  {
    id: 'a4_t1',
    title: 'Test 1: Stadtbibliothek (Online-Service)',
    subtitle: 'Offizielle Mitteilung • 10 Lücken (je 1 Wort)',
    topicAr: 'إعلان رسمي من المكتبة العامة حول الخدمة الرقمية',
    timeMin: 15,
    instruction: 'Lesen Sie die Mitteilung und ergänzen Sie in jeder Lücke (1–10) genau EIN passendes Wort. Es gibt keine Auswahlbox.',
    header: {
      from: 'Stadtbibliothek — Kundenservice',
      subject: 'Neuerungen bei der Online-Ausleihe'
    },
    segments: [
      { text: 'Liebe Leserinnen und Leser,\n\nwir freuen uns sehr, Ihnen mitteilen zu können, ' },
      { type: 'example', label: '0', answer: 'dass' },
      { text: ' unser digitales Angebot ab sofort noch umfangreicher ist. Alle Mitglieder, ' },
      {
        type: 'gap', num: 1,
        accept: ['die'],
        hintAr: 'ضمير وصل يعود على الجمع (Alle Mitglieder).',
        explainAr: 'ضمير الوصل للجمع (die Mitglieder) في حالة الفاعل Nominativ هو die.'
      },
      { text: ' über einen gültigen Bibliotheksausweis verfügen, können rund ' },
      {
        type: 'gap', num: 2,
        accept: ['um'],
        hintAr: 'تعبير ثابت يعني "على مدار الساعة" (rund ... die Uhr).',
        explainAr: 'التعبير الألماني الثابت هو: rund um die Uhr (على مدار الساعة).'
      },
      { text: ' die Uhr E-Books, Hörbücher und aktuelle Zeitungen ausleihen.\n\nUnser neues Portal richtet ' },
      {
        type: 'gap', num: 3,
        accept: ['sich'],
        hintAr: 'ضمير انعكاسي للفعل sich richten an (يتوجه إلى).',
        explainAr: 'الفعل sich richten an فعل انعكاسي يحتاج الضمير sich.'
      },
      { text: ' sowohl an Schülerinnen und Schüler ' },
      {
        type: 'gap', num: 4,
        accept: ['als'],
        hintAr: 'رابط ثنائي شهير: sowohl ... (...) auch (كلاً من ... و ...).',
        explainAr: 'الرابط الثنائي هو: sowohl ... als auch.'
      },
      { text: ' auch an Erwachsene, die sich bequem von zu Hause ' },
      {
        type: 'gap', num: 5,
        accept: ['aus'],
        hintAr: 'تعبير ثابت: von zu Hause ... (من المنزل).',
        explainAr: 'التعبير الثابت هو von zu Hause aus (من المنزل).'
      },
      { text: ' weiterbilden möchten. Bitte achten Sie dabei ' },
      {
        type: 'gap', num: 6,
        accept: ['auf'],
        hintAr: 'حرف الجر الذي يلازم الفعل achten (ينتبه إلى).',
        explainAr: 'الفعل achten يأخذ دائماً حرف الجر auf + Akkusativ.'
      },
      { text: ' die jeweilige Leihfrist, die automatisch nach drei Wochen endet.\n\nSollten Sie Fragen ' },
      {
        type: 'gap', num: 7,
        accept: ['zu'],
        hintAr: 'حرف جر يأتي بعد Fragen (أسئلة حول النظام الجديد، لاحظ وجود dem بعدها).',
        explainAr: 'نستخدم Fragen zu + Dativ (zu dem neuen System).'
      },
      { text: ' dem neuen System haben, können Sie sich jederzeit ' },
      {
        type: 'gap', num: 8,
        accept: ['an'],
        hintAr: 'حرف جر مع الفعل sich wenden (يتوجه بالسؤال إلى شخص/فريق).',
        explainAr: 'الفعل sich wenden يأخذ حرف الجر an + Akkusativ (يتوجه إلى فريقنا).'
      },
      { text: ' unser Team wenden. Wir bedanken uns herzlich ' },
      {
        type: 'gap', num: 9,
        accept: ['für'],
        hintAr: 'حرف الجر الذي يأتي مع sich bedanken (يشكر على).',
        explainAr: 'الفعل sich bedanken يأخذ دائماً حرف الجر für + Akkusativ.'
      },
      { text: ' Ihr Vertrauen und wünschen Ihnen viel Freude ' },
      {
        type: 'gap', num: 10,
        accept: ['beim'],
        hintAr: 'حرف جر مدمج مع أداة تعريف قبل المصدر المُسمّى Lesen (عند القراءة).',
        explainAr: 'التعبير الثابت: viel Freude beim Lesen (bei + dem = beim).'
      },
      { text: ' Lesen!\n\nMit freundlichen Grüßen\nIhr Bibliotheksteam' }
    ]
  },
  {
    id: 'a4_t2',
    title: 'Test 2: B2-Prüfungsvorbereitung (Kurs)',
    subtitle: 'E-Mail einer Sprachschule • 10 Lücken (je 1 Wort)',
    topicAr: 'رسالة من معهد لغات حول دورة التحضير لامتحان B2',
    timeMin: 15,
    instruction: 'Lesen Sie die E-Mail und ergänzen Sie in jeder Lücke (1–10) genau EIN passendes Wort.',
    header: {
      from: 'Sprachinstitut Fokus — Kursleitung',
      subject: 'Bestätigung Ihrer Anmeldung zum B2-Kurs'
    },
    segments: [
      { text: 'Sehr geehrte Kursteilnehmerinnen und Kursteilnehmer,\n\nvielen Dank ' },
      { type: 'example', label: '0', answer: 'für' },
      { text: ' Ihr Interesse an unserem Intensivkurs! In den kommenden acht Wochen werden wir uns gezielt ' },
      {
        type: 'gap', num: 1,
        accept: ['auf'],
        hintAr: 'حرف الجر مع الفعل sich vorbereiten (يستعد لـ).',
        explainAr: 'الفعل sich vorbereiten يأخذ دائماً حرف الجر auf + Akkusativ.'
      },
      { text: ' die ÖSD-Prüfung B2 vorbereiten. Der Kurs eignet ' },
      {
        type: 'gap', num: 2,
        accept: ['sich'],
        hintAr: 'ضمير انعكاسي مع الفعل sich eignen für (يناسب).',
        explainAr: 'الفعل sich eignen für فعل انعكاسي يحتاج الضمير sich.'
      },
      { text: ' besonders für Lernende, die bereits gute B1-Kenntnisse besitzen.\n\nAm ersten Kurstag sprechen wir zuerst ' },
      {
        type: 'gap', num: 3,
        accept: ['über'],
        hintAr: 'حرف الجر مع الفعل sprechen (يتحدث عن موضوع).',
        explainAr: 'الفعل sprechen بمعنى "يتحدث عن" يأخذ über + Akkusativ.'
      },
      { text: ' den genauen Ablauf der vier Prüfungsteile. Danach konzentrieren wir uns ' },
      {
        type: 'gap', num: 4,
        accept: ['auf'],
        hintAr: 'حرف الجر مع sich konzentrieren (يركز على).',
        explainAr: 'الفعل sich konzentrieren يأخذ دائماً auf + Akkusativ.'
      },
      { text: ' das Leseverstehen und die wichtigsten Grammatikstrukturen. ' },
      {
        type: 'gap', num: 5,
        accept: ['Obwohl', 'Wenngleich'],
        hintAr: 'أداة ربط تعني "على الرغم من أن" (لاحظ وجود الفعل في نهاية الجملة).',
        explainAr: 'أداة الربط Obwohl (على الرغم من أن) تربط جملة التناقض وتضع الفعل ist في النهاية.'
      },
      { text: ' das Niveau anspruchsvoll ist, können Sie sich voll auf unsere Unterstützung ' },
      {
        type: 'gap', num: 6,
        accept: ['verlassen'],
        hintAr: 'فعل يعني "يعتمد على" (يأتي مع sich ... auf).',
        explainAr: 'الفعل sich verlassen auf = يعتمد على / يثق بـ.'
      },
      { text: '.\n\nBitte bringen Sie zum ersten Termin einen Block sowie ' },
      {
        type: 'gap', num: 7,
        accept: ['einen'],
        hintAr: 'أداة نكرة للمذكر في حالة Akkusativ قبل Kugelschreiber (قلم حبر).',
        explainAr: 'كلمة Kugelschreiber مذكرة (der) وبعد bringen تكون Akkusativ → einen.'
      },
      { text: ' Kugelschreiber mit. Falls Sie an einem Tag nicht teilnehmen ' },
      {
        type: 'gap', num: 8,
        accept: ['können'],
        hintAr: 'فعل ناقص (Modalverb) بصيغة الجمع مع Sie يعني "يستطيع".',
        explainAr: 'إذا لم تستطع المشاركة → nicht teilnehmen können.'
      },
      { text: ', bitten wir Sie ' },
      {
        type: 'gap', num: 9,
        accept: ['um'],
        hintAr: 'حرف الجر مع الفعل bitten (يطلب).',
        explainAr: 'الفعل bitten يأخذ دائماً حرف الجر um + Akkusativ (bitten um Nachricht).'
      },
      { text: ' eine kurze Nachricht per E-Mail.\n\nWir freuen uns ' },
      {
        type: 'gap', num: 10,
        accept: ['auf'],
        hintAr: 'حرف الجر مع sich freuen للشيء القادم في المستقبل.',
        explainAr: 'لأن بداية الدورة في المستقبل، نستخدم sich freuen auf + Akkusativ.'
      },
      { text: ' eine erfolgreiche gemeinsame Zeit!\n\nHerzliche Grüße\nIhr Kursteam' }
    ]
  },
  {
    id: 'a4_t3',
    title: 'Test 3: Bewerbung & Vorstellungsgespräch',
    subtitle: 'Formelle E-Mail • 10 Lücken (je 1 Wort)',
    topicAr: 'رسالة رسمية بخصوص التقدم لوظيفة ودعوة لمقابلة عمل',
    timeMin: 15,
    instruction: 'Lesen Sie die formelle E-Mail und ergänzen Sie in jeder Lücke (1–10) genau EIN passendes Wort.',
    header: {
      from: 'Personalabteilung — AlpenTech GmbH',
      subject: 'Ihre Bewerbung um ein Praktikum'
    },
    segments: [
      { text: 'Sehr geehrte Frau Weber,\n\nwir beziehen uns ' },
      { type: 'example', label: '0', answer: 'auf' },
      { text: ' Ihre Bewerbung vom 12. Mai und danken Ihnen für Ihr großes Interesse ' },
      {
        type: 'gap', num: 1,
        accept: ['an'],
        hintAr: 'حرف الجر الذي يأتي مع الاسم Interesse (اهتمام بـ) — انتبه: الاسم يأخذ an وليس für!',
        explainAr: 'مهم جداً في B2: الفعل sich interessieren يأخذ für، لكن الاسم das Interesse يأخذ an + Dativ!'
      },
      { text: ' unserem Unternehmen. Ihre Unterlagen haben uns sehr überzeugt, ' },
      {
        type: 'gap', num: 2,
        accept: ['weil', 'da'],
        hintAr: 'أداة ربط للسبب تعني "لأن" وتدفع الفعل للنهاية.',
        explainAr: 'أداة الربط السببية weil (أو da) تضع الفعل verfügen في نهاية الجملة.'
      },
      { text: ' Sie bereits über erste praktische Erfahrungen verfügen.\n\nDeshalb möchten wir Sie gerne zu ' },
      {
        type: 'gap', num: 3,
        accept: ['einem'],
        hintAr: 'أداة نكرة للمحايد (das Gespräch) في حالة Dativ بعد zu.',
        explainAr: 'حرف الجر zu يأخذ دائماً Dativ، وكلمة Gespräch محايدة (das) → zu einem Gespräch.'
      },
      { text: ' persönlichen Gespräch einladen, ' },
      {
        type: 'gap', num: 4,
        accept: ['um'],
        hintAr: 'تركيب الغاية الشهير: (... ... zu + Infinitiv) يعني "لكي".',
        explainAr: 'التركيب الشهير للهدف هو: um ... zu + Infinitiv (لكي نتعرف عليك).'
      },
      { text: ' Sie näher kennenzulernen. Als möglichen Termin schlagen wir Dienstag ' },
      {
        type: 'gap', num: 5,
        accept: ['um'],
        hintAr: 'حرف جر للساعات (في الساعة 10:00).',
        explainAr: 'قبل الساعات في الألمانية نستخدم دائماً um (um 10:00 Uhr).'
      },
      { text: ' 10:00 Uhr in unserem Büro vor.\n\nBitte teilen Sie uns bis Freitag mit, ' },
      {
        type: 'gap', num: 6,
        accept: ['ob'],
        hintAr: 'أداة ربط للسؤال غير المباشر بمعنى "ما إذا كان".',
        explainAr: 'للسؤال غير المباشر (هل يناسبك الموعد؟) نستخدم ob.'
      },
      { text: ' dieser Termin für Sie passt. Sollten Sie verhindert ' },
      {
        type: 'gap', num: 7,
        accept: ['sein'],
        hintAr: 'فعل الكينونة في المصدر بعد Sollten (إذا كنت مشغولاً/معتذراً).',
        explainAr: 'التعبير الرسمي: verhindert sein (لديه مانع/مشغول).'
      },
      { text: ', einigen wir uns selbstverständlich gerne auf einen ' },
      {
        type: 'gap', num: 8,
        accept: ['anderen', 'neuen'],
        hintAr: 'صفة تعني "آخر" أو "جديد" (بصيغة Akkusativ مذكر بعد einen).',
        explainAr: 'بعد einen (مذكر Akkusativ) تأخذ الصفة النهاية -en: anderen أو neuen.'
      },
      { text: ' Zeitpunkt. Wir möchten außerdem darauf hinweisen, ' },
      {
        type: 'gap', num: 9,
        accept: ['dass'],
        hintAr: 'أداة ربط بمعنى "أنّ" (نود الإشارة إلى أنّ...).',
        explainAr: 'بعد darauf hinweisen تأتي الجملة الجانبية بـ dass.'
      },
      { text: ' eventuelle Reisekosten von uns erstattet ' },
      {
        type: 'gap', num: 10,
        accept: ['werden'],
        hintAr: 'فعل المبني للمجهول (Passiv) في صيغة الجمع مع Reisekosten.',
        explainAr: 'صيغة المبني للمجهول (Passiv Präsens) مع الجمع: erstattet werden (يتم تعويضها).'
      },
      { text: '.\n\nMit freundlichen Grüßen\nDr. Thomas Berger' }
    ]
  }
];
