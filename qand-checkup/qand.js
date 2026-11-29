(function () {
  'use strict'
  // «Qand kasalligida Check-up» (5 tizim, 23 tahlil, 890 000) — Check-up 360 dan ALOHIDA mahsulot.
  // Ariza VIAMED CRM'ga tushadi (qiziqish «Check-up 5 систем (сахар)», manba «Сайт») va operator guruhiga xabar ketadi.
  var API = window.LEAD_API || 'https://viamed.azimboyev.uz/api/v1/public/web-lead'
  var ICONS = {
    check: '<path d="M5 12l5 5L20 7"/>',
    drop: '<path d="M12 2.7l5.7 5.6a8 8 0 1 1-11.3 0z"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>',
    users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="M21 21l-4.3-4.3"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    flask: '<path d="M9 3h6M10 3v6L4.5 19a1.5 1.5 0 0 0 1.3 2h12.4a1.5 1.5 0 0 0 1.3-2L14 9V3"/><path d="M7 15h10"/>',
    activity: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    brain: '<path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96.44 2.5 2.5 0 0 1-2.96-3.08 3 3 0 0 1-.34-5.58 2.5 2.5 0 0 1 1.32-4.24A2.5 2.5 0 0 1 9.5 2zM14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96.44 2.5 2.5 0 0 0 2.96-3.08 3 3 0 0 0 .34-5.58 2.5 2.5 0 0 0-1.32-4.24A2.5 2.5 0 0 0 14.5 2z"/>',
    lungs: '<path d="M12 4v8M12 12c-1 1-3 1.5-4 1M12 12c1 1 3 1.5 4 1"/><path d="M7 7C4 9 3 14 3 17c0 2 1.5 3 3.5 2.5S9 17 9 15V9.5C9 7.5 8.2 6.3 7 7zM17 7c3 2 4 7 4 10 0 2-1.5 3-3.5 2.5S15 17 15 15V9.5c0-2 .8-3.2 2-2.5z"/>',
    bone: '<path d="M17 10c.7-.7 1.7-.6 2.5-.5a2.5 2.5 0 1 0-2.9-2.9c.1.8.2 1.8-.5 2.5l-5.2 5.2c-.7.7-1.7.6-2.5.5a2.5 2.5 0 1 0 2.9 2.9c-.1-.8-.2-1.8.5-2.5z"/>',
    scan: '<path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2"/><circle cx="12" cy="12" r="3"/>'
  }
  function icon(n, s) { s = s || 20; return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[n] || ICONS.check) + '</svg>' }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] }) }
  function $(id) { return document.getElementById(id) }

  // Paket tarkibi (CEO prays-rasmi «5 тизим чек-апи», 2026-11-29). Tahlil nomlari — ruscha, laboratoriyadagidek.
  var GROUPS = [
    { uz: 'Asab tizimi', ru: 'Нервная система', items: ['Тиреотропный гормон (ТТГ / TSH)', 'Креатинин (с расчётом eGFR)', 'Натрий (Na)', 'Калий (K)'] },
    { uz: 'Yurak-qon tomir tizimi', ru: 'Сердечно-сосудистая система', items: ['Общий холестерин', 'Холестерин ЛПНП (LDL-C)', 'Холестерин ЛПВП (HDL-C)', 'Триглицериды', 'Глюкоза плазмы натощак'] },
    { uz: 'Nafas olish tizimi', ru: 'Дыхательная система', items: ['Общий анализ крови + лейкоцитарная формула + СОЭ'] },
    { uz: 'Ovqat hazm qilish tizimi', ru: 'Пищеварительная система', items: ['Аланинаминотрансфераза (АЛТ)', 'Аспартатаминотрансфераза (АСТ)', 'Щелочная фосфатаза (ALP)', 'Гамма-глутамилтрансфераза (ГГТ)', 'Общий билирубин', 'Прямой билирубин'] },
    { uz: 'Tayanch-harakat tizimi', ru: 'Опорно-двигательная система', items: ['Общая креатинкиназа (КФК / CK)', 'Общий кальций', 'Неорганический фосфор', 'Магний', 'С-реактивный белок (СРБ / CRP)', 'АСЛ-О (антистрептолизин-О)', 'Ревматоидный фактор (РФ / RF)'] }
  ]

  var SLOTS = ['08–09', '09–10', '10–11', '11–12']
  var PROBLEM_KEYS = ['sugar', 'prevent', 'heart', 'digest', 'fatigue', 'other']
  var C = {
    uz: {
      meta_title: 'Qand kasalligida Check-up — 5 tizim | VIAMED',
      notice: 'Tahlillar ertalab och qoringa topshiriladi, har kungi ertalabki joylar soni cheklangan — oldindan yozilishni tavsiya qilamiz.',
      f_date: 'Qaysi kuni kelish qulay? (ixtiyoriy)', d_any: 'Operator bilan kelishaman',
      f_slot: 'Qaysi vaqtda? (ixtiyoriy)',
      wd: ['Yak', 'Du', 'Se', 'Chor', 'Pay', 'Ju', 'Sha'], mon: ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'],
      lab_alt: 'Hamshira tahlil uchun qon olmoqda',
      photo_alt: 'Jamoliddin Jalolovich, VIAMED',
      doc_name: 'Jamoliddin Jalolovich',
      doc_role: 'VIAMED klinikasi, 20 yildan ortiq tajriba',
      badge: '5 tizim · 23 ta tahlil',
      h1: 'Qand kasalligida Check-up — <em>5 asosiy tizimni</em> tekshirib oling',
      sub: 'Qandli diabet yurak-qon tomir, buyrak, asab va boshqa tizimlarga ham ta\'sir qiladi. Bir tashrifda 23 ta qon tahlili orqali ularning holatini bilib olasiz — 890 000 so\'m.',
      cta: 'Check-up\'ga yozilish',
      cta2: 'Nimalar kiradi?',
      facts: [['flask', '23 ta laboratoriya tahlili'], ['activity', '5 ta asosiy tizim'], ['clock', 'Bitta tashrif, ertalab och qoringa']],
      what_eyebrow: 'Nimani tekshiradi',
      what_h2: '5 ta asosiy tizim',
      what_lead: 'Qand kasalligida ayniqsa nazorat qilish kerak bo\'lgan tizimlar bitta tekshiruvda.',
      sys: [
        { icon: 'brain', title: 'Asab tizimi', text: 'TTG, kreatinin (eGFR), natriy, kaliy — uvishish yoki sezuvchanlik pasayganda.' },
        { icon: 'heart', title: 'Yurak-qon tomir tizimi', text: 'Xolesterin (umumiy, LPNP, LPVP), triglitseridlar, och qoringa glyukoza.' },
        { icon: 'lungs', title: 'Nafas olish tizimi', text: 'Umumiy qon tahlili, leykotsitar formula va EChT.' },
        { icon: 'drop', title: 'Ovqat hazm qilish tizimi', text: 'Jigar va o\'t yo\'llari: ALT, AST, ishqoriy fosfataza, GGT, bilirubin.' },
        { icon: 'bone', title: 'Tayanch-harakat tizimi', text: 'KFK, kalsiy, fosfor, magniy, SRB, ASL-O, revmatoid omil.' },
        { icon: 'shield', title: 'Natijalarni shifokor ko\'radi', text: 'Natijalar tayyor bo\'lgach, kerak bo\'lsa shifokorimizga yozilishga yordam beramiz.' }
      ],
      list_eyebrow: 'To\'liq ro\'yxat',
      list_h2: 'Check-up tarkibi: 23 ta tahlil',
      list_lead: 'Tahlillar 5 ta tizim bo\'yicha guruhlangan. Hammasi bitta qon topshirishda olinadi.',
      list_total: '5 tizim · 23 ta tahlil — 890 000 so\'m',
      n_items: 'ta',
      who_eyebrow: 'Kimga',
      who_h2: 'Kimlarga ayniqsa foydali',
      who: [
        { icon: 'activity', title: 'Qandli diabeti borlar', text: 'Diabet boshqa a\'zolarga ham ta\'sir qiladi — ularni muntazam nazorat qilish muhim.' },
        { icon: 'search', title: 'Qandi ko\'tarilib turganlar', text: 'Qon tahlilida qand yuqori chiqqan bo\'lsa yoki chanqoq, tez-tez siyish bezovta qilsa.' },
        { icon: 'users', title: 'Oilasida diabet borlar', text: 'Yaqinlaringizda qandli diabet bo\'lsa, o\'zingizni ham tekshirib turing.' },
        { icon: 'calendar', title: 'Uzoq vaqt tekshirilmaganlar', text: 'Oxirgi marta qachon tahlil topshirganingizni eslay olmasangiz.' },
        { icon: 'clock', title: 'Holsizlik, uvishish sezganlar', text: 'Tez charchash, oyoq-qo\'l uvishishi sababini bilmoqchi bo\'lsangiz.' },
        { icon: 'heart', title: 'Bosimi yoki xolesterini yuqorilar', text: 'Yurak-qon tomir ko\'rsatkichlarini qand bilan birga ko\'rish foydali.' }
      ],
      steps_eyebrow: 'Tartib',
      steps_h2: 'Qanday o\'tadi',
      steps: [
        ['Ariza qoldirasiz', 'Operatorimiz qo\'ng\'iroq qilib, qulay kun va vaqtni kelishadi, tayyorgarlikni tushuntiradi.'],
        ['Ertalab och qoringa kelasiz', 'Qon topshirasiz — hammasi bitta tashrifda, ko\'p vaqt olmaydi.'],
        ['Natijalar', 'Natijalar tayyor bo\'lgach sizga xabar beramiz.']
      ],
      price_t: 'Qand kasalligida Check-up · 5 tizim',
      sum: 'so\'m',
      price_items: ['23 ta laboratoriya tahlili', '5 ta asosiy tizim: asab, yurak-qon tomir, nafas, ovqat hazm, tayanch-harakat', 'Bitta tashrifda'],
      faq_eyebrow: 'Savollar',
      faq_h2: 'Ko\'p beriladigan savollar',
      faq: [
        ['Qanday tayyorlanish kerak?', 'Ertalab och qoringa keling: oxirgi ovqat kechasi, 8–12 soat oldin. Toza suv ichish mumkin. Qand tushiruvchi dorilarni qanday qabul qilishni operatorimiz yoki shifokoringiz bilan kelishing.'],
        ['Qancha vaqt oladi?', 'Qon topshirish bir necha daqiqa oladi.'],
        ['UZI kiradimi?', 'Yo\'q, bu check-up 23 ta qon tahlilidan iborat. UZI va kengroq tekshiruv kerak bo\'lsa, operatorimiz boshqa variantlarni aytib beradi.'],
        ['Tahlilda o\'zgarish chiqsa nima bo\'ladi?', 'Natijani shifokorga ko\'rsatish kerak. Kerak bo\'lsa, klinikamiz shifokorlariga yozilishga yordam beramiz.'],
        ['Qayerda joylashgansiz?', 'Toshkent, Yunusobod tumani, Gullola ko\'chasi, 5a-uy.']
      ],
      form_h2: 'Check-up\'ga yoziling',
      form_lead: 'Ism va telefoningizni qoldiring — operatorimiz qo\'ng\'iroq qilib, qulay vaqtni kelishadi.',
      form_points: [['check', '5 tizim · 23 ta tahlil — 890 000 so\'m'], ['check', 'Bitta tashrifda'], ['check', 'Toshkent, Yunusobod tumani']],
      f_name: 'Ismingiz', e_name: 'Ismingizni yozing',
      f_phone: 'Telefon raqamingiz', e_phone: 'Raqamni to\'liq yozing',
      f_problem: 'Nima sababdan tekshirilmoqchisiz? (ixtiyoriy)',
      problems: ['Qand, diabet', 'Profilaktika', 'Yurak, bosim', 'Oshqozon-ichak, jigar', 'Holsizlik, charchoq', 'Boshqa'],
      f_submit: 'Yozilish', f_sending: 'Yuborilmoqda…',
      f_note: 'Ma\'lumotlaringiz faqat qabulga yozish uchun ishlatiladi.',
      e_send: 'Yuborib bo\'lmadi. Iltimos, qayta urinib ko\'ring yoki qo\'ng\'iroq qiling.',
      e_rate: 'Juda ko\'p urinish. Birozdan keyin qayta urinib ko\'ring.',
      ok_title: 'Rahmat, {name}! 😊',
      ok_text: 'Arizangiz qabul qilindi. Ish vaqtida operatorimiz tez orada qo\'ng\'iroq qilib, qulay vaqtni kelishadi.',
      alt_tg: '💬 Telegram\'da savol berish',
      foot_about: 'VIAMED — tibbiy-genetik klinika: tashxisdan natijagacha.',
      foot_license: 'SSV litsenziyasi', foot_license_link: 'Litsenziyani ko\'rish',
      foot_addr: 'Manzil', addr1: 'Toshkent, Yunusobod tumani, Gullola ko\'chasi, 5a-uy',
      foot_contact: 'Bog\'lanish'
    },
    ru: {
      meta_title: 'Check-up при сахарном диабете — 5 систем | VIAMED',
      notice: 'Анализы сдаются утром натощак, количество утренних мест каждый день ограничено — рекомендуем записаться заранее.',
      f_date: 'Какой день удобен? (необязательно)', d_any: 'Согласую с оператором',
      f_slot: 'Во сколько? (необязательно)',
      wd: ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'], mon: ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'],
      lab_alt: 'Медсестра берёт кровь на анализ',
      photo_alt: 'Жамолиддин Жалолович, VIAMED',
      doc_name: 'Жамолиддин Жалолович',
      doc_role: 'Клиника VIAMED, более 20 лет опыта',
      badge: '5 систем · 23 анализа',
      h1: 'Check-up при сахарном диабете — <em>проверьте 5 основных систем</em>',
      sub: 'Сахарный диабет влияет на сердце и сосуды, почки, нервную и другие системы. За один визит 23 анализа крови покажут их состояние — 890 000 сум.',
      cta: 'Записаться на Check-up',
      cta2: 'Что входит?',
      facts: [['flask', '23 лабораторных анализа'], ['activity', '5 основных систем'], ['clock', 'Один визит, утром натощак']],
      what_eyebrow: 'Что проверяем',
      what_h2: '5 основных систем',
      what_lead: 'Системы, которые особенно важно контролировать при диабете, — в одной проверке.',
      sys: [
        { icon: 'brain', title: 'Нервная система', text: 'ТТГ, креатинин (eGFR), натрий, калий — при онемении или снижении чувствительности.' },
        { icon: 'heart', title: 'Сердечно-сосудистая система', text: 'Холестерин (общий, ЛПНП, ЛПВП), триглицериды, глюкоза натощак.' },
        { icon: 'lungs', title: 'Дыхательная система', text: 'Общий анализ крови, лейкоцитарная формула и СОЭ.' },
        { icon: 'drop', title: 'Пищеварительная система', text: 'Печень и желчные пути: АЛТ, АСТ, щелочная фосфатаза, ГГТ, билирубин.' },
        { icon: 'bone', title: 'Опорно-двигательная система', text: 'КФК, кальций, фосфор, магний, СРБ, АСЛ-О, ревматоидный фактор.' },
        { icon: 'shield', title: 'Результаты посмотрит врач', text: 'Когда результаты будут готовы, при необходимости поможем записаться к врачу.' }
      ],
      list_eyebrow: 'Полный список',
      list_h2: 'Состав Check-up: 23 анализа',
      list_lead: 'Анализы сгруппированы по 5 системам. Всё сдаётся за одно взятие крови.',
      list_total: '5 систем · 23 анализа — 890 000 сум',
      n_items: '',
      who_eyebrow: 'Кому',
      who_h2: 'Кому особенно полезно',
      who: [
        { icon: 'activity', title: 'Есть сахарный диабет', text: 'Диабет влияет на другие органы — их важно регулярно контролировать.' },
        { icon: 'search', title: 'Повышается сахар', text: 'Если в анализах высокий сахар или беспокоят жажда и частое мочеиспускание.' },
        { icon: 'users', title: 'Диабет в семье', text: 'Если у близких сахарный диабет — проверяйтесь и вы.' },
        { icon: 'calendar', title: 'Давно не проверялись', text: 'Если не помните, когда в последний раз сдавали анализы.' },
        { icon: 'clock', title: 'Слабость, онемение', text: 'Хотите понять причину усталости, онемения рук и ног.' },
        { icon: 'heart', title: 'Высокое давление или холестерин', text: 'Полезно видеть показатели сердца и сосудов вместе с сахаром.' }
      ],
      steps_eyebrow: 'Порядок',
      steps_h2: 'Как это проходит',
      steps: [
        ['Оставляете заявку', 'Оператор перезвонит, согласует удобный день и расскажет о подготовке.'],
        ['Приходите утром натощак', 'Сдаёте кровь — всё за один визит, это недолго.'],
        ['Результаты', 'Когда результаты будут готовы, мы вам сообщим.']
      ],
      price_t: 'Check-up при сахарном диабете · 5 систем',
      sum: 'сум',
      price_items: ['23 лабораторных анализа', '5 основных систем: нервная, сердечно-сосудистая, дыхательная, пищеварительная, опорно-двигательная', 'За один визит'],
      faq_eyebrow: 'Вопросы',
      faq_h2: 'Частые вопросы',
      faq: [
        ['Как подготовиться?', 'Приходите утром натощак: последний приём пищи — вечером, за 8–12 часов. Чистую воду пить можно. Как принимать сахароснижающие препараты, уточните у оператора или своего врача.'],
        ['Сколько это занимает?', 'Сдача крови занимает несколько минут.'],
        ['Входит ли УЗИ?', 'Нет, этот check-up состоит из 23 анализов крови. Если нужно УЗИ и более широкое обследование, оператор расскажет о других вариантах.'],
        ['Что если в анализах будут отклонения?', 'Результаты нужно показать врачу. При необходимости поможем записаться к врачам клиники.'],
        ['Где вы находитесь?', 'Ташкент, Юнусабадский район, ул. Гуллола, 5а.']
      ],
      form_h2: 'Запишитесь на Check-up',
      form_lead: 'Оставьте имя и телефон — оператор перезвонит и согласует удобное время.',
      form_points: [['check', '5 систем · 23 анализа — 890 000 сум'], ['check', 'За один визит'], ['check', 'Ташкент, Юнусабадский район']],
      f_name: 'Ваше имя', e_name: 'Напишите имя',
      f_phone: 'Номер телефона', e_phone: 'Введите номер полностью',
      f_problem: 'Почему хотите провериться? (необязательно)',
      problems: ['Сахар, диабет', 'Профилактика', 'Сердце, давление', 'ЖКТ, печень', 'Слабость, усталость', 'Другое'],
      f_submit: 'Записаться', f_sending: 'Отправляем…',
      f_note: 'Ваши данные используются только для записи на приём.',
      e_send: 'Не удалось отправить. Попробуйте ещё раз или позвоните нам.',
      e_rate: 'Слишком много попыток. Попробуйте чуть позже.',
      ok_title: 'Спасибо, {name}! 😊',
      ok_text: 'Заявка принята. В рабочее время оператор скоро перезвонит и согласует удобное время.',
      alt_tg: '💬 Задать вопрос в Telegram',
      foot_about: 'VIAMED — медико-генетическая клиника: от диагноза до результата.',
      foot_license: 'Лицензия МЗ', foot_license_link: 'Посмотреть лицензию',
      foot_addr: 'Адрес', addr1: 'Ташкент, Юнусабадский район, ул. Гуллола, 5а',
      foot_contact: 'Контакты'
    }
  }

  var lang = 'uz'
  try { var saved = localStorage.getItem('vm_lang'); if (saved === 'ru' || saved === 'uz') lang = saved } catch (e) {}
  if (/[?&]lang=ru\b/.test(location.search)) lang = 'ru'
  var params = new URLSearchParams(location.search)
  var utm = {
    source: (params.get('utm_source') || 'qand-checkup-landing').slice(0, 60),
    campaign: (params.get('utm_campaign') || '').slice(0, 80),
    content: (params.get('utm_content') || '').slice(0, 80)
  }
  var sentName = ''
  function t(k) {
    var v = C[lang][k]; return v == null ? C.uz[k] : v
  }
  function item(s) { var p = s.split('|'); return p.length > 1 ? (lang === 'ru' ? p[1] : p[0]) : s }

  function render() {
    document.documentElement.lang = lang
    document.title = t('meta_title')
    document.querySelectorAll('[data-lang]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.lang === lang)) })
    document.querySelectorAll('[data-i18n]').forEach(function (el) { el.textContent = t(el.dataset.i18n) })
    document.querySelectorAll('[data-i18n-html]').forEach(function (el) { el.innerHTML = t(el.dataset.i18nHtml) })
    document.querySelectorAll('[data-i18n-alt]').forEach(function (el) { el.alt = t(el.dataset.i18nAlt) })
    document.querySelectorAll('[data-i18n-list]').forEach(function (el) {
      el.innerHTML = t(el.dataset.i18nList).map(function (x) { return '<li><span class="ic">' + icon(x[0], 18) + '</span><span>' + esc(x[1]) + '</span></li>' }).join('')
    })
    document.querySelectorAll('[data-i18n-plain]').forEach(function (el) {
      el.innerHTML = t(el.dataset.i18nPlain).map(function (x) { return '<li>' + esc(x) + '</li>' }).join('')
    })
    var card = function (c) { return '<div class="card"><div class="ic">' + icon(c.icon, 22) + '</div><h3>' + esc(c.title) + '</h3><p>' + esc(c.text) + '</p></div>' }
    $('sys-cards').innerHTML = t('sys').map(card).join('')
    $('who-cards').innerHTML = t('who').map(card).join('')
    $('groups').innerHTML = GROUPS.map(function (g) {
      return '<details class="grp"><summary><b>' + esc(g[lang]) + '</b><small>' + (g.count ? esc(g.count[lang]) : g.items.length) + (!g.count && t('n_items') ? ' ' + t('n_items') : '') + '</small></summary><ul>' +
        g.items.map(function (x) { return '<li>' + esc(item(x)) + '</li>' }).join('') + '</ul></details>'
    }).join('')
    $('steps').innerHTML = t('steps').map(function (s) { return '<li><b>' + esc(s[0]) + '</b><span>' + esc(s[1]) + '</span></li>' }).join('')
    $('faq').innerHTML = t('faq').map(function (f) { return '<details><summary>' + esc(f[0]) + '</summary><p>' + esc(f[1]) + '</p></details>' }).join('')
    var ds = $('date'), dcur = ds.value, opts = '<option value="">' + esc(t('d_any')) + '</option>'
    for (var i = 1, n = 0; n < 14 && i < 20; i++) {
      var d = new Date(Date.now() + i * 864e5); if (d.getDay() === 0) continue; n++
      var iso = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2)
      var lbl = t('wd')[d.getDay()] + ', ' + d.getDate() + ' ' + t('mon')[d.getMonth()]
      opts += '<option value="' + iso + '"' + (iso === dcur ? ' selected' : '') + '>' + esc(lbl) + '</option>'
    }
    ds.innerHTML = opts
    var sc = $('slot-chips'), scur = (sc.querySelector('input:checked') || {}).value
    sc.innerHTML = SLOTS.map(function (k) { return '<label class="chip"><input type="radio" name="slot" value="' + k + '"' + (k === scur ? ' checked' : '') + '><span>' + k.replace('–', ':00–') + ':00</span></label>' }).join('')
    var chips = $('problem-chips'), cur = (chips.querySelector('input:checked') || {}).value
    chips.innerHTML = PROBLEM_KEYS.map(function (k, i) {
      return '<label class="chip"><input type="radio" name="problem" value="' + k + '"' + (k === cur ? ' checked' : '') + '><span>' + esc(t('problems')[i]) + '</span></label>'
    }).join('')
    if (sentName) $('ok-title').textContent = t('ok_title').replace('{name}', sentName)
  }

  document.querySelectorAll('[data-lang]').forEach(function (b) {
    b.addEventListener('click', function () { lang = b.dataset.lang; try { localStorage.setItem('vm_lang', lang) } catch (e) {} render() })
  })

  var phone = $('phone')
  function digits(v) { var d = v.replace(/\D/g, ''); if (d.indexOf('998') === 0) d = d.slice(3); return d.slice(0, 9) }
  function fmt(d) { var o = '+998'; if (d.length) o += ' ' + d.slice(0, 2); if (d.length > 2) o += ' ' + d.slice(2, 5); if (d.length > 5) o += ' ' + d.slice(5, 7); if (d.length > 7) o += ' ' + d.slice(7, 9); return o }
  phone.addEventListener('focus', function () { if (!phone.value) phone.value = '+998 ' })
  phone.addEventListener('input', function () { phone.value = fmt(digits(phone.value)); $('f-phone').classList.remove('bad') })
  $('name').addEventListener('input', function () { $('f-name').classList.remove('bad') })

  var form = $('lead-form'), alertBox = $('form-alert'), btn = $('submit')
  form.addEventListener('submit', function (e) {
    e.preventDefault()
    alertBox.classList.remove('show')
    var name = form.name.value.trim(), d = digits(phone.value), ok = true
    if (name.length < 2) { $('f-name').classList.add('bad'); ok = false }
    if (d.length !== 9) { $('f-phone').classList.add('bad'); ok = false }
    if (!ok) { (name.length < 2 ? form.name : phone).focus(); return }
    btn.disabled = true; btn.textContent = t('f_sending')
    fetch(API, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: name, phone: '+998' + d, plan: 'checkup5',
        problem: (form.querySelector('input[name=problem]:checked') || {}).value || '',
        date: $('date').value, slot: (form.querySelector('input[name=slot]:checked') || {}).value || '',
        source: utm.source, campaign: utm.campaign, content: utm.content, website: form.website.value
      })
    }).then(function (r) {
      if (!r.ok) { var er = new Error(String(r.status)); er.status = r.status; throw er }
      sentName = name
      try { if (window.fbq) window.fbq('track', 'Lead', { content_name: 'checkup5' }) } catch (e2) {}
      $('ok-title').textContent = t('ok_title').replace('{name}', name)
      $('form-box').classList.add('sent')
      $('form-box').scrollIntoView({ behavior: 'smooth', block: 'start' })
    }).catch(function (err) {
      alertBox.textContent = err.status === 429 ? t('e_rate') : t('e_send')
      alertBox.classList.add('show')
    }).then(function () { btn.disabled = false; btn.textContent = t('f_submit') })
  })

  var sticky = $('sticky'), heroGone = false, formSeen = false
  function upd() { sticky.classList.toggle('show', heroGone && !formSeen) }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { heroGone = !es[0].isIntersecting; upd() }).observe(document.querySelector('.hero'))
    new IntersectionObserver(function (es) { formSeen = es[0].isIntersecting; upd() }, { threshold: .15 }).observe($('yozilish'))
  }
  render()
})()
