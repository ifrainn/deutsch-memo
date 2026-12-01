// Default deck: 40 unique German verbs with prepositions (+ Akkusativ)
// Note: #41 in the original list was a duplicate of #30 (sich beschränken auf)

const PREPOSITION_META = {
  auf: { color: '#38BDF8', bg: 'rgba(56, 189, 248, 0.16)', label: 'auf + Akk' },
  'über': { color: '#A78BFA', bg: 'rgba(167, 139, 250, 0.16)', label: 'über + Akk' },
  'für': { color: '#34D399', bg: 'rgba(52, 211, 153, 0.16)', label: 'für + Akk' },
  um: { color: '#FBBF24', bg: 'rgba(251, 191, 36, 0.16)', label: 'um + Akk' },
  an: { color: '#FB7185', bg: 'rgba(251, 113, 133, 0.16)', label: 'an + Akk' },
  gegen: { color: '#F97316', bg: 'rgba(249, 115, 22, 0.16)', label: 'gegen + Akk' },
  in: { color: '#F472B6', bg: 'rgba(244, 114, 182, 0.16)', label: 'in + Akk' },
  other: { color: '#94A3B8', bg: 'rgba(148, 163, 184, 0.16)', label: 'Präp' }
};

const DEFAULT_WORDS = [
  {
    id: 'w1',
    verb: 'sich freuen',
    prep: 'auf',
    german: 'sich freuen auf',
    arabic: 'يتطلع إلى / يفرح بقدوم',
    gramCase: 'Akkusativ',
    exampleDe: 'Ich freue mich auf den Urlaub.',
    exampleAr: 'أتطلع إلى العطلة (أفرح بقدومها).',
    tip: 'مع auf للشيء القادم في المستقبل (بعكس über للحاضر/الماضي).'
  },
  {
    id: 'w2',
    verb: 'sich freuen',
    prep: 'über',
    german: 'sich freuen über',
    arabic: 'يفرح بـ',
    gramCase: 'Akkusativ',
    exampleDe: 'Ich freue mich über dein Geschenk.',
    exampleAr: 'أفرح بهديتك.',
    tip: 'مع über لشيء حدث الآن أو في الماضي بالفعل.'
  },
  {
    id: 'w3',
    verb: 'sprechen',
    prep: 'über',
    german: 'sprechen über',
    arabic: 'يتحدث عن',
    gramCase: 'Akkusativ',
    exampleDe: 'Wir sprechen über unsere Pläne.',
    exampleAr: 'نحن نتحدث عن خططنا.',
    tip: 'über تأتي غالباً بمعنى "عن موضوع ما".'
  },
  {
    id: 'w4',
    verb: 'sich interessieren',
    prep: 'für',
    german: 'sich interessieren für',
    arabic: 'يهتم بـ',
    gramCase: 'Akkusativ',
    exampleDe: 'Er interessiert sich für deutsche Kultur.',
    exampleAr: 'هو يهتم بالثقافة الألمانية.',
    tip: 'احفظها دائماً مع für + Akkusativ.'
  },
  {
    id: 'w5',
    verb: 'sich kümmern',
    prep: 'um',
    german: 'sich kümmern um',
    arabic: 'يعتني بـ / يهتم بشؤون',
    gramCase: 'Akkusativ',
    exampleDe: 'Sie kümmert sich um ihre Großmutter.',
    exampleAr: 'هي تعتني بجدتها.',
    tip: 'um تعطي معنى الإحاطة والاهتمام بشخص أو أمر.'
  },
  {
    id: 'w6',
    verb: 'bitten',
    prep: 'um',
    german: 'bitten um',
    arabic: 'يطلب',
    gramCase: 'Akkusativ',
    exampleDe: 'Ich bitte dich um Hilfe.',
    exampleAr: 'أطلب منك المساعدة.',
    tip: 'تذكّر الجملة الشهيرة: um Hilfe bitten (يطلب المساعدة).'
  },
  {
    id: 'w7',
    verb: 'sich erinnern',
    prep: 'an',
    german: 'sich erinnern an',
    arabic: 'يتذكر',
    gramCase: 'Akkusativ',
    exampleDe: 'Ich erinnere mich an unseren Urlaub.',
    exampleAr: 'أتذكر عطلتنا.',
    tip: 'أفعال التفكير والذاكرة (denken / erinnern) تأتي مع an.'
  },
  {
    id: 'w8',
    verb: 'sich vorbereiten',
    prep: 'auf',
    german: 'sich vorbereiten auf',
    arabic: 'يستعد لـ',
    gramCase: 'Akkusativ',
    exampleDe: 'Ich bereite mich auf die Prüfung vor.',
    exampleAr: 'أستعد للامتحان.',
    tip: 'فعل منفصل (vor|bereiten) + auf لشيء قادم.'
  },
  {
    id: 'w9',
    verb: 'sich entscheiden',
    prep: 'für',
    german: 'sich entscheiden für',
    arabic: 'يختار / يقرر لصالح',
    gramCase: 'Akkusativ',
    exampleDe: 'Wir haben uns für das neue Auto entschieden.',
    exampleAr: 'قررنا اختيار السيارة الجديدة.',
    tip: 'für = مع / لصالح (عكسها gegen = ضد).'
  },
  {
    id: 'w10',
    verb: 'sich entscheiden',
    prep: 'gegen',
    german: 'sich entscheiden gegen',
    arabic: 'يقرر ضد / يرفض',
    gramCase: 'Akkusativ',
    exampleDe: 'Er hat sich gegen den Job entschieden.',
    exampleAr: 'قرر رفض الوظيفة.',
    tip: 'gegen تعني "ضد" وتأخذ دائماً Akkusativ.'
  },
  {
    id: 'w11',
    verb: 'sich verlieben',
    prep: 'in',
    german: 'sich verlieben in',
    arabic: 'يقع في حب',
    gramCase: 'Akkusativ',
    exampleDe: 'Er hat sich in diese Stadt verliebt.',
    exampleAr: 'وقع في حب هذه المدينة.',
    tip: 'حرفياً مثل الإنجليزية: fall in love -> sich verlieben in.'
  },
  {
    id: 'w12',
    verb: 'sich gewöhnen',
    prep: 'an',
    german: 'sich gewöhnen an',
    arabic: 'يعتاد على',
    gramCase: 'Akkusativ',
    exampleDe: 'Ich gewöhne mich langsam an das Wetter.',
    exampleAr: 'أعتاد ببطء على الطقس.',
    tip: 'اربطها بـ: gewöhnen an (يعتاد على شيء/مكان).'
  },
  {
    id: 'w13',
    verb: 'glauben',
    prep: 'an',
    german: 'glauben an',
    arabic: 'يؤمن بـ',
    gramCase: 'Akkusativ',
    exampleDe: 'Ich glaube an meinen Erfolg.',
    exampleAr: 'أؤمن بنجاحي.',
    tip: 'glauben an = الإيمان بـ (فكرة/نجاح/شخص).'
  },
  {
    id: 'w14',
    verb: 'achten',
    prep: 'auf',
    german: 'achten auf',
    arabic: 'ينتبه إلى / يراعي',
    gramCase: 'Akkusativ',
    exampleDe: 'Bitte achte auf deine Gesundheit.',
    exampleAr: 'من فضلك انتبه لصحتك.',
    tip: 'أفعال الانتباه والتركيز (achten / aufpassen / konzentrieren) تأخذ auf.'
  },
  {
    id: 'w15',
    verb: 'aufpassen',
    prep: 'auf',
    german: 'aufpassen auf',
    arabic: 'ينتبه إلى / يراقب',
    gramCase: 'Akkusativ',
    exampleDe: 'Kannst du kurz auf meine Tasche aufpassen?',
    exampleAr: 'هل يمكنك الانتباه لحقيبتي قليلاً؟',
    tip: 'فعل منفصل (auf|passen) ويكرر نفس حرف الجر auf!'
  },
  {
    id: 'w16',
    verb: 'sich ärgern',
    prep: 'über',
    german: 'sich ärgern über',
    arabic: 'ينزعج من',
    gramCase: 'Akkusativ',
    exampleDe: 'Sie ärgert sich über die Verspätung.',
    exampleAr: 'هي تنزعج من التأخير.',
    tip: 'أفعال المشاعر تجاه أمر ما (freuen / ärgern / wundern / beschweren) تأخذ über.'
  },
  {
    id: 'w17',
    verb: 'sich beschweren',
    prep: 'über',
    german: 'sich beschweren über',
    arabic: 'يشتكي من',
    gramCase: 'Akkusativ',
    exampleDe: 'Der Gast beschwert sich über den Lärm.',
    exampleAr: 'الضيف يشتكي من الضوضاء.',
    tip: 'تأتي مع über للشيء الذي تشتكي منه (ومع bei للشخص الذي تشتكي لديه).'
  },
  {
    id: 'w18',
    verb: 'sich bewerben',
    prep: 'um',
    german: 'sich bewerben um',
    arabic: 'يتقدم بطلب للحصول على',
    gramCase: 'Akkusativ',
    exampleDe: 'Ich bewerbe mich um eine Stelle als Entwickler.',
    exampleAr: 'أتقدم بطلب لوظيفة كمطور.',
    tip: 'تذكّر: um eine Stelle / um ein Stipendium bewerben.'
  },
  {
    id: 'w19',
    verb: 'hoffen',
    prep: 'auf',
    german: 'hoffen auf',
    arabic: 'يأمل في',
    gramCase: 'Akkusativ',
    exampleDe: 'Wir hoffen auf gutes Wetter.',
    exampleAr: 'نأمل في طقس جيد.',
    tip: 'مثل sich freuen auf: الأمل والتطلع للمستقبل يأخذ auf.'
  },
  {
    id: 'w20',
    verb: 'verzichten',
    prep: 'auf',
    german: 'verzichten auf',
    arabic: 'يستغني عن / يتنازل عن',
    gramCase: 'Akkusativ',
    exampleDe: 'Ich verzichte heute auf Zucker.',
    exampleAr: 'أستغني اليوم عن السكر.',
    tip: 'فعل مهم جداً في مستوى B1/B2 — دائماً مع auf.'
  },
  {
    id: 'w21',
    verb: 'sich aussprechen',
    prep: 'für',
    german: 'sich aussprechen für',
    arabic: 'يؤيد / يعبر عن تأييده لـ',
    gramCase: 'Akkusativ',
    exampleDe: 'Viele sprechen sich für das neue Gesetz aus.',
    exampleAr: 'كثيرون يؤيدون القانون الجديد.',
    tip: 'فعل منفصل (aus|sprechen) + für = يؤيد.'
  },
  {
    id: 'w22',
    verb: 'sich aussprechen',
    prep: 'gegen',
    german: 'sich aussprechen gegen',
    arabic: 'يعارض',
    gramCase: 'Akkusativ',
    exampleDe: 'Die Mehrheit spricht sich gegen den Plan aus.',
    exampleAr: 'الأغلبية تعارض الخطة.',
    tip: 'عكس sich aussprechen für: هنا gegen = يعارض.'
  },
  {
    id: 'w23',
    verb: 'sich entscheiden',
    prep: 'über',
    german: 'sich entscheiden über',
    arabic: 'يبتّ في / يقرر بشأن',
    gramCase: 'Akkusativ',
    exampleDe: 'Das Gericht entscheidet über den Antrag.',
    exampleAr: 'المحكمة تبتّ في الطلب.',
    tip: 'بمعنى البت في موضوع ما (غالباً تستخدم رسمياً أيضاً بدون sich: entscheiden über).'
  },
  {
    id: 'w24',
    verb: 'sich bedanken',
    prep: 'für',
    german: 'sich bedanken für',
    arabic: 'يشكر على',
    gramCase: 'Akkusativ',
    exampleDe: 'Ich bedanke mich für deine Hilfe.',
    exampleAr: 'أشكرك على مساعدتك.',
    tip: 'مثل danke für! الشكر على شيء دائماً يأخذ für.'
  },
  {
    id: 'w25',
    verb: 'sich beziehen',
    prep: 'auf',
    german: 'sich beziehen auf',
    arabic: 'يشير إلى / يتعلق بـ',
    gramCase: 'Akkusativ',
    exampleDe: 'Meine Frage bezieht sich auf den Text.',
    exampleAr: 'سؤالي يتعلق بالنص.',
    tip: 'مهم جداً في الإيميلات والرسائل الرسمية (Bezug auf).'
  },
  {
    id: 'w26',
    verb: 'hinweisen',
    prep: 'auf',
    german: 'hinweisen auf',
    arabic: 'ينبه إلى / يشير إلى',
    gramCase: 'Akkusativ',
    exampleDe: 'Der Lehrer weist auf den Fehler hin.',
    exampleAr: 'المعلم يشير إلى الخطأ.',
    tip: 'فعل منفصل (hin|weisen) + auf = يوجّه الانتباه إلى.'
  },
  {
    id: 'w27',
    verb: 'sich konzentrieren',
    prep: 'auf',
    german: 'sich konzentrieren auf',
    arabic: 'يركز على',
    gramCase: 'Akkusativ',
    exampleDe: 'Ich muss mich auf meine Arbeit konzentrieren.',
    exampleAr: 'يجب أن أركز على عملي.',
    tip: 'كل أفعال التركيز والانتباه تأخذ auf.'
  },
  {
    id: 'w28',
    verb: 'reagieren',
    prep: 'auf',
    german: 'reagieren auf',
    arabic: 'يستجيب لـ / يتفاعل مع',
    gramCase: 'Akkusativ',
    exampleDe: 'Er hat schnell auf meine Nachricht reagiert.',
    exampleAr: 'استجاب بسرعة لرسالتي.',
    tip: 'مثل antworten auf -> reagieren auf.'
  },
  {
    id: 'w29',
    verb: 'sich verlassen',
    prep: 'auf',
    german: 'sich verlassen auf',
    arabic: 'يعتمد على / يثق بـ',
    gramCase: 'Akkusativ',
    exampleDe: 'Du kannst dich immer auf mich verlassen.',
    exampleAr: 'يمكنك دائماً الاعتماد عليّ.',
    tip: 'جملة مفيدة للحفظ: Auf mich ist Verlass!'
  },
  {
    id: 'w30',
    verb: 'sich beschränken',
    prep: 'auf',
    german: 'sich beschränken auf',
    arabic: 'يقتصر على',
    gramCase: 'Akkusativ',
    exampleDe: 'Der Vortrag beschränkt sich auf das Wesentliche.',
    exampleAr: 'تقتصر المحاضرة على الأمور الأساسية.',
    tip: 'تذكّر Schranke (حاجز/حد) -> يحدّ نفسه أو يقتصر على.'
  },
  {
    id: 'w31',
    verb: 'sich einigen',
    prep: 'auf',
    german: 'sich einigen auf',
    arabic: 'يتفق على',
    gramCase: 'Akkusativ',
    exampleDe: 'Wir haben uns auf einen Termin geeinigt.',
    exampleAr: 'اتفقنا على موعد.',
    tip: 'من كلمة einig (متفق) + auf = يتفق على نتيجة أو موعد.'
  },
  {
    id: 'w32',
    verb: 'sich informieren',
    prep: 'über',
    german: 'sich informieren über',
    arabic: 'يستعلم عن / يحصل على معلومات عن',
    gramCase: 'Akkusativ',
    exampleDe: 'Ich informiere mich über den Kurs.',
    exampleAr: 'أستعلم عن الدورة التدريبية.',
    tip: 'عن موضوع ما = دائماً über.'
  },
  {
    id: 'w33',
    verb: 'verfügen',
    prep: 'über',
    german: 'verfügen über',
    arabic: 'يمتلك / يتوفر لديه',
    gramCase: 'Akkusativ',
    exampleDe: 'Sie verfügt über viel Erfahrung.',
    exampleAr: 'لديها خبرة كبيرة.',
    tip: 'بديل راقٍ ومستوى B2/C1 لفعل haben + über.'
  },
  {
    id: 'w34',
    verb: 'sich wundern',
    prep: 'über',
    german: 'sich wundern über',
    arabic: 'يتعجب من',
    gramCase: 'Akkusativ',
    exampleDe: 'Ich wundere mich über seine Antwort.',
    exampleAr: 'أتعجب من إجابته.',
    tip: 'من مجموعة المشاعر مع über (freuen, ärgern, wundern).'
  },
  {
    id: 'w35',
    verb: 'nachdenken',
    prep: 'über',
    german: 'nachdenken über',
    arabic: 'يفكر في / يتأمل',
    gramCase: 'Akkusativ',
    exampleDe: 'Ich denke über deine Idee nach.',
    exampleAr: 'أفكر بعمق في فكرتك.',
    tip: 'فعل منفصل (nach|denken): لاحظ أن denken تأخذ an، لكن nachdenken تأخذ über!'
  },
  {
    id: 'w36',
    verb: 'diskutieren',
    prep: 'über',
    german: 'diskutieren über',
    arabic: 'يناقش',
    gramCase: 'Akkusativ',
    exampleDe: 'Wir diskutieren über dieses Thema.',
    exampleAr: 'نحن نناقش هذا الموضوع.',
    tip: 'مثل sprechen über: مناقشة موضوع تأخذ über.'
  },
  {
    id: 'w37',
    verb: 'sich entschuldigen',
    prep: 'für',
    german: 'sich entschuldigen für',
    arabic: 'يعتذر عن',
    gramCase: 'Akkusativ',
    exampleDe: 'Ich entschuldige mich für die Verspätung.',
    exampleAr: 'أعتذر عن التأخير.',
    tip: 'الاعتذار عن خطأ يأخذ für (وللشخص يأخذ bei).'
  },
  {
    id: 'w38',
    verb: 'zurückgreifen',
    prep: 'auf',
    german: 'zurückgreifen auf',
    arabic: 'يلجأ إلى / يستعين بـ',
    gramCase: 'Akkusativ',
    exampleDe: 'Wir greifen auf alte Daten zurück.',
    exampleAr: 'نلجأ إلى البيانات القديمة (نستعين بها).',
    tip: 'فعل منفصل (zurück|greifen): حرفياً "يمد يده للخلف إلى شيء".'
  },
  {
    id: 'w39',
    verb: 'abzielen',
    prep: 'auf',
    german: 'abzielen auf',
    arabic: 'يهدف إلى',
    gramCase: 'Akkusativ',
    exampleDe: 'Die Maßnahme zielt auf bessere Qualität ab.',
    exampleAr: 'يهدف الإجراء إلى جودة أفضل.',
    tip: 'فعل منفصل (ab|zielen) من Ziel (هدف) + auf.'
  },
  {
    id: 'w40',
    verb: 'hinauslaufen',
    prep: 'auf',
    german: 'hinauslaufen auf',
    arabic: 'يؤدي إلى / يفضي إلى',
    gramCase: 'Akkusativ',
    exampleDe: 'Alles läuft auf einen Kompromiss hinaus.',
    exampleAr: 'كل شيء يؤدي في النهاية إلى حل وسط.',
    tip: 'فعل منفصل (hinaus|laufen): تخيل طريقاً ينتهي إلى نتيجة (auf).'
  },
  // Batch 2: Newly added verbs (+ Akkusativ)
  {
    id: 'w41',
    batch: 2,
    verb: 'sich berufen',
    prep: 'auf',
    german: 'sich berufen auf',
    arabic: 'يستند إلى / يستشهد بـ / يحتجّ بـ',
    gramCase: 'Akkusativ',
    exampleDe: 'Er beruft sich auf das neue Gesetz.',
    exampleAr: 'هو يستند إلى القانون الجديد.',
    tip: 'فعل رسمي ومهم جداً (مثل sich beziehen auf): كلاهما يأخذ auf + Akkusativ.'
  },
  {
    id: 'w42',
    batch: 2,
    verb: 'sich eignen',
    prep: 'für',
    german: 'sich eignen für',
    arabic: 'يصلح لـ / يناسب',
    gramCase: 'Akkusativ',
    exampleDe: 'Dieser Film eignet sich nicht für Kinder.',
    exampleAr: 'هذا الفيلم لا يناسب الأطفال.',
    tip: 'تذكّر: مناسب لـ = für (مثل geeignet für).'
  },
  {
    id: 'w43',
    batch: 2,
    verb: 'plädieren',
    prep: 'für',
    german: 'plädieren für',
    arabic: 'يدعو إلى / يؤيد / يترافع لصالح',
    gramCase: 'Akkusativ',
    exampleDe: 'Viele Experten plädieren für mehr Umweltschutz.',
    exampleAr: 'يدعو كثير من الخبراء إلى مزيد من حماية البيئة.',
    tip: 'مثل sich aussprechen für: التأييد والمطالبة بشيء دائماً مع für!'
  },
  {
    id: 'w44',
    batch: 2,
    verb: 'sich richten',
    prep: 'gegen',
    german: 'sich richten gegen',
    arabic: 'يتوجه ضد / يستهدف',
    gramCase: 'Akkusativ',
    exampleDe: 'Die Kritik richtet sich gegen den neuen Plan.',
    exampleAr: 'الانتقاد موجّه ضد الخطة الجديدة.',
    tip: 'قارن بينهما: sich richten gegen (ضد) بعكس sich richten an (موجّه إلى جمهور/شخص).'
  },
  {
    id: 'w45',
    batch: 2,
    verb: 'zurückzuführen sein',
    prep: 'auf',
    german: 'zurückzuführen sein auf',
    arabic: 'يُعزى إلى / يرجع سببه إلى',
    gramCase: 'Akkusativ',
    exampleDe: 'Der Erfolg ist auf harte Arbeit zurückzuführen.',
    exampleAr: 'يُعزى النجاح إلى العمل الجاد.',
    tip: 'تركيب رائع لمستوى B2/C1 لبيان السبب: ist auf [السبب] zurückzuführen.'
  },
  {
    id: 'w46',
    batch: 2,
    verb: 'sich richten',
    prep: 'an',
    german: 'sich richten an',
    arabic: 'يتوجه إلى / يخاطب',
    gramCase: 'Akkusativ',
    exampleDe: 'Dieser Kurs richtet sich an Anfänger.',
    exampleAr: 'هذه الدورة موجّهة للمبتدئين.',
    tip: 'دائماً تأتي مع an عند توجيه خطاب أو دورة أو إعلان لجمهور معين.'
  }
];

// Brain Families: Group verbs by shared meaning + preposition so 1 rule unlocks 5-10 verbs at once
const MEMORY_FAMILIES = [
  {
    id: 'fam_auf_future',
    emoji: '🎯',
    prep: 'auf',
    title: 'Future, Focus & Aim',
    ruleAr: 'كل ما يتعلق بالمستقبل، التركيز، الانتباه، أو الهدف يأخذ auf',
    hook: 'Look ahead / point at a target → auf',
    wordIds: ['w1', 'w8', 'w19', 'w14', 'w15', 'w27', 'w39', 'w40']
  },
  {
    id: 'fam_auf_rely',
    emoji: '🔗',
    prep: 'auf',
    title: 'Rely, Refer & Limit',
    ruleAr: 'الاعتماد على شيء، الاستناد إليه، الإشارة إليه، أو الاقتصار عليه → auf',
    hook: 'Lean, refer, or stand ON something → auf',
    wordIds: ['w29', 'w25', 'w41', 'w26', 'w28', 'w45', 'w38', 'w20', 'w30', 'w31']
  },
  {
    id: 'fam_ueber_feel',
    emoji: '😤',
    prep: 'über',
    title: 'Feelings About Events',
    ruleAr: 'المشاعر تجاه شيء حدث (فرح، انزعاج، شكوى، تعجب) كلها تأخذ über',
    hook: 'Emotions ABOUT what happened → über',
    wordIds: ['w2', 'w16', 'w17', 'w34']
  },
  {
    id: 'fam_ueber_talk',
    emoji: '💬',
    prep: 'über',
    title: 'Talk, Think & Know About',
    ruleAr: 'الحديث، النقاش، التفكير العميق، الاستعلام، أو امتلاك خبرة حول موضوع → über',
    hook: 'Speaking or thinking ABOUT a topic → über',
    wordIds: ['w3', 'w36', 'w35', 'w32', 'w23', 'w33']
  },
  {
    id: 'fam_fuer_gegen',
    emoji: '⚖️',
    prep: 'für',
    title: 'For vs. Against (Opposites)',
    ruleAr: 'التأييد، الشكر، الاهتمام، الملاءمة = für • المعارضة والرفض = gegen',
    hook: 'Support / suitable = für  ↔  Oppose = gegen',
    wordIds: ['w9', 'w10', 'w21', 'w22', 'w43', 'w44', 'w4', 'w24', 'w37', 'w42']
  },
  {
    id: 'fam_um_care',
    emoji: '🤝',
    prep: 'um',
    title: 'Care, Ask & Apply',
    ruleAr: '3 أفعال ذهبية فقط مع um: الاعتناء، الطلب، والتقدم لوظيفة',
    hook: 'Only 3 verbs with um — memorize them as 1 trio!',
    wordIds: ['w5', 'w6', 'w18']
  },
  {
    id: 'fam_an_in',
    emoji: '❤️',
    prep: 'an',
    title: 'Mind, Habit & Love',
    ruleAr: 'الذاكرة، العادة، الإيمان، والتوجيه لجمهور = an • الوقوع في الحب = in',
    hook: 'Memory, habit, belief, address = an  •  Love = in',
    wordIds: ['w7', 'w12', 'w13', 'w46', 'w11']
  }
];

// Side-by-Side Confusing Twins: Learn contrasts once and never mix them up again
const CONFUSING_TWINS = [
  {
    title: 'sich freuen: Future vs. Now',
    leftId: 'w1',
    leftTag: 'المستقبل (قادم)',
    rightId: 'w2',
    rightTag: 'الحاضر / الماضي'
  },
  {
    title: 'sich richten: To vs. Against',
    leftId: 'w46',
    leftTag: 'موجّه لجمهور',
    rightId: 'w44',
    rightTag: 'موجّه ضد'
  },
  {
    title: 'sich entscheiden: For vs. Against',
    leftId: 'w9',
    leftTag: 'يختار لصالح',
    rightId: 'w10',
    rightTag: 'يرفض / ضد'
  },
  {
    title: 'sich aussprechen: Support vs. Oppose',
    leftId: 'w21',
    leftTag: 'يؤيد',
    rightId: 'w22',
    rightTag: 'يعارض'
  },
  {
    title: 'Refer vs. Cite officially',
    leftId: 'w25',
    leftTag: 'يتعلق بـ / يشير',
    rightId: 'w41',
    rightTag: 'يستند إلى / يحتجّ بـ'
  }
];

// Word-Root / Visual Memory Breakdown (helps connect German parts -> Arabic meaning instantly)
const WORD_ROOTS = {
  w1: 'freuen (يفرح) + auf (نحو المستقبل) = يفرح بقدوم',
  w2: 'freuen (يفرح) + über (بسبب ما حدث) = يفرح بـ',
  w5: 'Kummer (همّ/انشغال) → kümmern um = يهتم بشؤون / يعتني',
  w8: 'vor (قبل) + bereit (جاهز) = يجهّز نفسه مسبقاً (يستعد)',
  w9: 'scheiden (يفصل/يختار) + für (لصالح) = يقرر لصالح',
  w11: 'ver + Liebe (حب) + in = يقع في الحب',
  w12: 'Gewohnheit (عادة) → gewöhnen an = يعتاد على',
  w15: 'auf + passen = يراقب وينتبه (نفس حرف الجر auf!)',
  w16: 'Ärger (غضب/إزعاج) → ärgern über = ينزعج من',
  w17: 'schwer (ثقيل) → beschweren = يشتكي مما يثقل عليه',
  w18: 'Werbung (إعلان/ترويج) → bewerben um = يروّج لنفسه لوظيفة (يتقدم بطلب)',
  w21: 'aus (للخارج) + sprechen (يتكلم) + für = يعبّر عن تأييده',
  w24: 'danke (شكراً) → bedanken für = يشكر على',
  w25: 'ziehen (يسحب/يربط) → beziehen auf = يربط كلامه بـ (يشير إلى)',
  w26: 'hin (إلى هناك) + weisen (يشير) = يوجّه الانتباه إلى',
  w29: 'verlassen auf = تترك نفسك بثقة على شخص (تعتمد عليه)',
  w30: 'Schranke (حاجز/حدّ) → beschränken auf = يحدّ نفسه بـ (يقتصر على)',
  w31: 'einig (متحد/متفق) → einigen auf = يتفق على',
  w34: 'Wunder (أعجوبة) → wundern über = يتعجب من',
  w35: 'nach (بعد/بعمق) + denken (يفكر) = يتأمل ويفكر في',
  w37: 'Schuld (ذنب) → entschuldigen = يزيل الذنب (يعتذر عن)',
  w38: 'zurück (للخلف) + greifen (يمسك بيده) = يمد يده للخلف ليستعين بـ',
  w39: 'ab + Ziel (هدف) + auf = يصوّب نحو هدف (يهدف إلى)',
  w40: 'hinaus (للخارج) + laufen (يمشي) = يمشي الطريق حتى ينتهي إلى (يؤدي إلى)',
  w41: 'be + rufen (ينادي/يستدعي) = يستدعي القانون كشاهد (يستند إلى)',
  w42: 'eigen (خاص/ملائم) → eignen für = يلائم / يصلح لـ',
  w43: 'Plädoyer (مرافعة قانونية) → plädieren für = يترافع لصالح / يدعو إلى',
  w44: 'richten (يوجّه) + gegen (ضد) = يتوجه ضد',
  w45: 'zurück (للخلف) + führen (يقود) = يرجع سببه إلى (يُعزى إلى)',
  w46: 'richten (يوجّه) + an (إلى) = يتوجه بالخطاب إلى'
};

