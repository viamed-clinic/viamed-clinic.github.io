(function () {
  'use strict'
  // Ariza VIAMED CRM'ga tushadi (qiziqish «Check-up 360», manba «Сайт») va operator guruhiga xabar ketadi.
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
    scan: '<path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2"/><circle cx="12" cy="12" r="3"/>'
  }
  function icon(n, s) { s = s || 20; return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[n] || ICONS.check) + '</svg>' }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] }) }
  function $(id) { return document.getElementById(id) }

  // Paket tarkibi (CEO ro'yxati, 2026-11-28). Tahlil nomlari laboratoriyadagidek — ruscha.
  var GROUPS = [
    { uz: 'Gormonlar va qalqonsimon bez', ru: 'Гормоны и щитовидная железа', items: ['Антитела к тиреопероксидазе (АТ-ТПО)', 'Антимюллеров гормон (АМГ)', 'Трийодтиронин свободный (Т3)', 'Лютеинизирующий гормон (ЛГ)', 'Тироксин свободный (Т4)', 'Прогестерон', 'Пролактин', 'Тестостерон свободный', 'Тиреотропный гормон (ТТГ)', 'Тестостерон общий', 'Фолликулостимулирующий гормон (ФСГ)', 'Эстрадиол', 'Кортизол', 'Кальцитонин', 'ДГЭА-С (DHEA-S)', 'Хорионический гонадотропин (ХГЧ)', 'Глобулин, связывающий половые гормоны (SHBG)'] },
    { uz: 'Vitaminlar va temir almashinuvi', ru: 'Витамины и обмен железа', items: ['Железо', 'Ферритин', 'Фолиевая кислота (витамин B9)', 'Цианокобаламин (витамин B12)', 'Витамин D общий (25-OH)'] },
    { uz: 'Qand almashinuvi', ru: 'Углеводный обмен', items: ['Глюкоза', 'Инсулин', 'Индекс инсулинорезистентности (HOMA-IR)'] },
    { uz: 'Umumiy qon tahlili va yallig\'lanish', ru: 'Общий анализ крови и воспаление', items: ['Общий анализ крови (ОАК), 28 параметров + СОЭ', 'Скорость оседания эритроцитов (СОЭ)', 'Ревмопробы (РФ, СРБ, АСЛ-О)', 'Иммуноглобулин E (IgE)'] },
    { uz: 'Qon ivishi', ru: 'Свёртываемость крови', items: ['АЧТВ', 'D-димер', 'Тромбиновое время', 'Фибриноген', 'Коагулограмма', 'Время свёртывания крови'] },
    { uz: 'Qon biokimyosi: jigar, buyrak, minerallar', ru: 'Биохимия крови: печень, почки, минералы', items: ['АЛТ', 'АСТ', 'Альбумин', 'Кальций', 'Креатинин', 'Магний', 'Мочевая кислота', 'Мочевина', 'Общий билирубин и его фракции', 'Общий белок', 'Общий билирубин', 'Прямой билирубин', 'Калий', 'Скорость клубочковой фильтрации (СКФ)', 'Щелочная фосфатаза', 'ГГТ', 'Гомоцистеин'] },
    { uz: 'TORCH tekshiruvlari', ru: 'TORCH-исследования', items: ['Токсоплазма IgG', 'Токсоплазма IgM', 'Краснуха IgM', 'Краснуха IgG', 'Цитомегаловирус (CMV) IgG', 'Цитомегаловирус (CMV) IgM', 'Вирус простого герпеса 1/2 IgG', 'Вирус простого герпеса 1/2 IgM'] },
    { uz: 'Infeksiyalar va parazitlar', ru: 'Инфекции и паразиты', items: ['Сифилис (RW), экспресс-тест', 'ВИЧ, экспресс-тест', 'Гепатит C', 'Гепатит B', 'Аскариды', 'Лямблии'] },
    { uz: 'Siydik tahlillari', ru: 'Анализы мочи', items: ['Общий анализ мочи (ОАМ)', 'Глюкоза в моче', 'Креатинин в моче', 'Анализ мочи по Нечипоренко', 'Кальций в моче', 'Микроальбумин в моче'] },
    { uz: 'Andrologiya va surtmalar', ru: 'Андрология и мазки', items: ['Спермограмма', 'Спермограмма по ВОЗ', 'Мазок'] },
    { uz: 'UZI', ru: 'УЗИ', count: { uz: '2 soha', ru: '2 зоны' }, items: ['UZI — o\'zingiz tanlagan 2 ta soha|УЗИ — 2 зоны на ваш выбор'] }
  ]

  var SLOTS = ['08–09', '09–10', '10–11', '11–12']
  var RECIPIENT_KEYS = ['mother', 'father', 'both']
  var PROBLEM_KEYS = ['parents', 'prevent', 'sugar', 'heart', 'digest', 'fatigue', 'other']
  var C = {
    uz: {
      meta_title: 'VIAMED Check-up 360',
      notice: 'Tahlillar ertalab och qoringa topshiriladi, har kungi ertalabki joylar soni cheklangan — oldindan yozilishni tavsiya qilamiz.',
      f_date: 'Qaysi kuni kelish qulay? (ixtiyoriy)', d_any: 'Operator bilan kelishaman',
      f_slot: 'Qaysi vaqtda? (ixtiyoriy)',
      f_onco: 'Onko-tekshiruv haqida ham ma\'lumot olmoqchiman',
      wd: ['Yak', 'Du', 'Se', 'Chor', 'Pay', 'Ju', 'Sha'], mon: ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'],
      onco_h3: '🎗 Paket ichida: onko-tekshiruv',
      onco_p1: 'Check-up 360 narxiga quyidagi ikki tekshiruv ham kiradi — alohida to\'lov yo\'q:',
      onco_items: ['Onkogenetik test — o\'sma jarayoniga moyillikni genetik usulda, oldindan baholaydi', 'RAE (rak-embrional antigen) — organizmda o\'sma jarayoni boshlanganda ko\'tarilishi mumkin bo\'lgan ko\'rsatkich'],
      onco_p2: 'Bu ikki xil tekshiruv: biri xavfni oldindan baholaydi, ikkinchisi jarayon boshlanganini bildiradi. Natijalarni shifokor tushuntirib beradi.',
      par_alt: 'Farzandlar keksa ota-onasi bilan',
      lab_alt: 'Hamshira tahlil uchun qon olmoqda',
      par_eyebrow: 'Ota-onangiz uchun',
      par_h2: '55 yoshdan keyin — yiliga bir marta to\'liq tekshiruv',
      par_lead: 'Yosh o\'tgani sari qon bosimi, qand, yurak-qon tomir, buyrak va qalqonsimon bez bilan bog\'liq muammolar ko\'pincha sekin va sezilmay boshlanadi — bir kuni "birdan" bilinib qoladi. Muntazam tahlillar ularni erta ko\'rishga va shifokor bilan vaqtida choralar ko\'rishga yordam beradi.',
      par_points: [['heart', 'Ota-onalar ko\'pincha "hech qayerim og\'rimayapti" deb shifokorga bormaydi — tekshiruvni siz tashkil qilib bering'], ['clock', 'Hammasi bitta tashrifda: ertalab kelib, tahlil topshirib, UZI\'dan o\'tadi'], ['users', 'Ariza qoldirganda o\'z raqamingizni yozing — qulay vaqtni siz bilan kelishamiz']],
      par_gift: 'Ota-onangizga eng qadrli sovg\'a — sog\'lig\'iga e\'tibor 💙',
      par_cta: 'Ota-onamni yozdirish',
      gallery: [['uzi', 'UZI tekshiruvi — o\'sha tashrifning o\'zida'], ['natija', 'Natijalarni shifokorga ko\'rsatib, kerak bo\'lsa davom ettirasiz']],
      // «Ota-onaga sovg'a» kampaniyasi (?v=sovga yoki utm_content sv_*). Onko va UZI — «narx ichida» (bepul qo'shimcha EMAS)
      v_gift: {
        badge: '🎁 Yangi yil sovg\'asi', h1: 'Ota-onangizga eng yaxshi sovg\'a — <em>sog\'lig\'ini tekshirtirish</em>',
        sub: 'Bu yil sayohat emas — g\'amxo\'rlik sovg\'a qiling. VIAMED Check-up 360: 75 ta tahlil, 2 sohaga UZI va onko-tekshiruv bitta tashrifda. Hammasi narx ichida — 4 900 000 so\'m. Sovg\'a sertifikati sifatida ham rasmiylashtiramiz.',
        cta: 'Ota-onamga sovg\'a qilish', par_eyebrow: 'Sovg\'a', par_h2: 'Ota-onangiz uchun eng qadrli sovg\'a — sog\'lig\'iga e\'tibor',
        par_cta: 'Ota-onamga sovg\'a qilish', form_h2: 'Ota-onangizga Check-up 360 sovg\'a qiling',
        form_lead: 'O\'z ismingiz va raqamingizni qoldiring — operatorimiz siz bilan ota-onangiz uchun qulay kunni kelishadi va sertifikat haqida aytib beradi.',
        f_date: 'Ota-onangiz qaysi kuni kela oladi? (ixtiyoriy)'
      },
      v_gift2: { badge: '💙 Ota-onamiz uchun', h1: 'Ota-onamiz uzoq yillar <em>yonimizda sog\' bo\'lishini</em> istaymiz', sub: 'Yiliga bir marta check-up — g\'amxo\'rlikning eng oddiy yo\'li. VIAMED Check-up 360: 75 ta tahlil, 2 sohaga UZI va onko-tekshiruv bitta tashrifda. Hammasi narx ichida — 4 900 000 so\'m.', cta: 'Ota-onamni yozdirish', par_cta: 'Ota-onamni yozdirish' },
      f_recipient: 'Kim uchun?', recipients: ['Onam uchun', 'Otam uchun', 'Ikkalasi uchun'],
      recipient_hint: 'Ikkalasi uchun — har biriga alohida Check-up 360 (har biri 4 900 000 so\'m).',
      f_gift: '🎁 Sovg\'a sertifikati sifatida rasmiylashtirmoqchiman',
      gift_faq: ['Sovg\'a sertifikati qanday beriladi?', 'Ariza qoldirsangiz, operatorimiz qo\'ng\'iroq qilib, sertifikatni qanday olish va to\'lov tartibini tushuntiradi. Ota-onangiz o\'zlariga qulay kuni kelishadi.'],
      v_parents: { badge: 'Ota-onangiz uchun g\'amxo\'rlik', h1: 'Ota-onangiz sog\'lig\'ini <em>vaqtida tekshirtiring</em>', sub: '55 yoshdan keyin ko\'p muammolar uzoq vaqt sezilmay kechadi. VIAMED Check-up 360: 75 ta tahlil, 2 sohaga UZI va onko-tekshiruv bitta tashrifda — 4 900 000 so\'m.', cta: 'Ota-onamni yozdirish' },
      photo_alt: 'Jamoliddin Jalolovich, VIAMED',
      doc_name: 'Jamoliddin Jalolovich',
      doc_role: 'VIAMED klinikasi, 20 yildan ortiq tajriba',
      badge: '75 ta tahlil + 2 sohaga UZI',
      h1: 'VIAMED Check-up 360 — <em>organizmingizni har tomonlama</em> tekshirib oling',
      sub: 'Ko\'p kasalliklar boshida hech qanday belgi bermaydi. Bir tashrifda qon, siydik tahlillari va UZI orqali yurak-qon tomir, jigar, buyrak, qalqonsimon bez, qand almashinuvi va gormonlaringiz holatini bilib olasiz.',
      cta: 'Check-up\'ga yozilish',
      cta2: 'Nimalar kiradi?',
      facts: [['flask', '75 ta laboratoriya tahlili'], ['scan', 'UZI — istalgan 2 ta soha'], ['clock', 'Bitta tashrif, ertalab och qoringa']],
      what_eyebrow: 'Nimani tekshiradi',
      what_h2: 'Asosiy tizimlar bir joyda',
      what_lead: 'Check-up 360 ko\'rsatkichlari organizmning asosiy tizimlari qanday ishlayotganini ko\'rsatadi — muammo bo\'lsa, uni erta payqashga yordam beradi.',
      sys: [
        { icon: 'heart', title: 'Yurak va qon tomirlar', text: 'Qon ivishi (koagulogramma, D-dimer), gomotsistein, yallig\'lanish ko\'rsatkichlari.' },
        { icon: 'drop', title: 'Jigar va buyrak', text: 'ALT, AST, bilirubin, GGT, kreatinin, mochevina, SKF, siydik tahlillari.' },
        { icon: 'activity', title: 'Qand almashinuvi', text: 'Glyukoza, insulin va insulinga chidamlilik indeksi (HOMA-IR).' },
        { icon: 'shield', title: 'Qalqonsimon bez va gormonlar', text: 'TTG, T3, T4, AT-TPO, jinsiy gormonlar — jinsingizga qarab.' },
        { icon: 'sun', title: 'Vitaminlar va kamqonlik', text: 'Temir, ferritin, D, B12, B9 vitaminlari, umumiy qon tahlili 28 ko\'rsatkich.' },
        { icon: 'search', title: 'Infeksiyalar', text: 'Gepatit B va C, OIV, sifilis, TORCH, parazitlar.' }
      ],
      list_eyebrow: 'To\'liq ro\'yxat',
      list_h2: 'Check-up 360 tarkibi',
      list_lead: 'Ayrim tahlillar (masalan, jinsiy gormonlar, spermogramma, surtma) jinsingizga qarab belgilanadi — operatorimiz yozilishda aytib beradi.',
      list_total: '75 ta tahlil + 2 sohaga UZI + onko-tekshiruv — 4 900 000 so\'m',
      n_items: 'ta',
      who_eyebrow: 'Kimga',
      who_h2: 'Kimlarga ayniqsa foydali',
      who: [
        { icon: 'calendar', title: 'Uzoq vaqt tekshirilmaganlar', text: 'Oxirgi marta qachon tahlil topshirganingizni eslay olmasangiz.' },
        { icon: 'activity', title: 'Qand yoki bosim muammosi borlar', text: 'Qandli diabet va yuqori bosim boshqa a\'zolarga ham ta\'sir qiladi — ularni ham nazorat qilish muhim.' },
        { icon: 'users', title: 'Oilasida surunkali kasallik borlar', text: 'Yaqinlaringizda diabet, yurak yoki qalqonsimon bez kasalligi bo\'lsa.' },
        { icon: 'clock', title: 'Tez charchaydiganlar', text: 'Holsizlik, uyqusizlik, vazn o\'zgarishi sababini bilmoqchi bo\'lsangiz.' },
        { icon: 'heart', title: 'Oila qurish yoki farzand rejalashtirayotganlar', text: 'Infeksiyalar, gormonlar va umumiy salomatlikni oldindan bilib olish uchun.' },
        { icon: 'shield', title: 'O\'zini va yaqinlarini asrovchilar', text: 'Yiliga bir marta to\'liq tekshiruv — xotirjamlik uchun.' }
      ],
      steps_eyebrow: 'Tartib',
      steps_h2: 'Qanday o\'tadi',
      steps: [
        ['Ariza qoldirasiz', 'Operatorimiz qo\'ng\'iroq qilib, qulay kun va vaqtni kelishadi, tayyorgarlikni tushuntiradi.'],
        ['Ertalab och qoringa kelasiz', 'Qon va siydik topshirasiz, UZI tekshiruvidan o\'tasiz — hammasi bitta tashrifda.'],
        ['Natijalar', 'Natijalar tayyor bo\'lgach sizga xabar beramiz.']
      ],
      price_t: 'VIAMED Check-up 360',
      sum: 'so\'m',
      price_items: ['75 ta laboratoriya tahlili', 'UZI — o\'zingiz tanlagan 2 ta soha', 'Onko-tekshiruv: onkogenetik test va RAE', 'Hammasi bitta tashrifda'],
      faq_eyebrow: 'Savollar',
      faq_h2: 'Ko\'p beriladigan savollar',
      faq: [
        ['Qanday tayyorlanish kerak?', 'Ertalab och qoringa keling: oxirgi ovqat kechasi, 8–12 soat oldin. Toza suv ichish mumkin. Qolgan tafsilotlarni operatorimiz aytadi.'],
        ['Qancha vaqt oladi?', 'Tahlil topshirish va UZI odatda bir necha soat ichida tugaydi.'],
        ['Ayollar uchun qachon kelgan ma\'qul?', 'Ayrim gormonlar hayz siklining ma\'lum kunlarida topshiriladi — operatorimiz sizga qulay kunni tanlab beradi.'],
        ['Tahlilda o\'zgarish chiqsa nima bo\'ladi?', 'Natijani shifokorga ko\'rsatish kerak. Kerak bo\'lsa, klinikamiz shifokorlariga yozilishga yordam beramiz.'],
        ['Qayerda joylashgansiz?', 'Toshkent, Yunusobod tumani, Gullola ko\'chasi, 5a-uy.']
      ],
      form_h2: 'Check-up 360 ga yoziling',
      form_lead: 'Ism va telefoningizni qoldiring — operatorimiz qo\'ng\'iroq qilib, qulay vaqtni kelishadi.',
      form_points: [['check', '75 ta tahlil + 2 sohaga UZI + onko-tekshiruv'], ['check', 'Bitta tashrifda'], ['check', 'Toshkent, Yunusobod tumani']],
      f_name: 'Ismingiz', e_name: 'Ismingizni yozing',
      f_phone: 'Telefon raqamingiz', e_phone: 'Raqamni to\'liq yozing',
      f_problem: 'Nima sababdan tekshirilmoqchisiz? (ixtiyoriy)',
      problems: ['Ota-onam uchun', 'Profilaktika', 'Qand, diabet', 'Yurak, bosim', 'Oshqozon-ichak, jigar', 'Holsizlik, charchoq', 'Boshqa'],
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
      meta_title: 'VIAMED Check-up 360',
      notice: 'Анализы сдаются утром натощак, количество утренних мест каждый день ограничено — рекомендуем записаться заранее.',
      f_date: 'Какой день удобен? (необязательно)', d_any: 'Согласую с оператором',
      f_slot: 'Во сколько? (необязательно)',
      f_onco: 'Хочу узнать и про онко-обследование',
      wd: ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'], mon: ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'],
      onco_h3: '🎗 Входит в пакет: онко-обследование',
      onco_p1: 'В стоимость Check-up 360 входят и эти два исследования — без доплаты:',
      onco_items: ['Онкогенетический тест — заранее оценивает предрасположенность к опухолевому процессу генетическим методом', 'РЭА (раково-эмбриональный антиген) — показатель, который может повышаться, когда в организме начинается опухолевый процесс'],
      onco_p2: 'Это два разных исследования: одно заранее оценивает риск, другое показывает, что процесс начался. Результаты объяснит врач.',
      par_alt: 'Взрослые дети с пожилыми родителями',
      lab_alt: 'Медсестра берёт кровь на анализ',
      par_eyebrow: 'Для ваших родителей',
      par_h2: 'После 55 — полная проверка раз в год',
      par_lead: 'С возрастом проблемы с давлением, сахаром, сердцем и сосудами, почками и щитовидной железой часто начинаются медленно и незаметно — а потом проявляются «вдруг». Регулярные анализы помогают увидеть их рано и вовремя принять меры вместе с врачом.',
      par_points: [['heart', 'Родители часто не идут к врачу, потому что «ничего не болит» — организуйте проверку сами'], ['clock', 'Всё за один визит: утром приходят, сдают анализы и проходят УЗИ'], ['users', 'При записи оставьте свой номер — согласуем удобное время с вами']],
      par_gift: 'Лучший подарок родителям — внимание к их здоровью 💙',
      par_cta: 'Записать родителей',
      gallery: [['uzi', 'УЗИ — в тот же визит'], ['natija', 'Результаты покажете врачу и при необходимости продолжите']],
      v_gift: {
        badge: '🎁 Новогодний подарок', h1: 'Лучший подарок родителям — <em>проверка здоровья</em>',
        sub: 'В этом году не путешествие, а забота. VIAMED Check-up 360: 75 анализов, УЗИ 2 зон и онко-обследование за один визит. Всё входит в стоимость — 4 900 000 сум. Можно оформить подарочным сертификатом.',
        cta: 'Подарить родителям', par_eyebrow: 'Подарок', par_h2: 'Самый ценный подарок родителям — внимание к их здоровью',
        par_cta: 'Подарить родителям', form_h2: 'Подарите родителям Check-up 360',
        form_lead: 'Оставьте своё имя и номер — оператор согласует с вами удобный день для родителей и расскажет о сертификате.',
        f_date: 'В какой день родители смогут прийти? (необязательно)'
      },
      v_gift2: { badge: '💙 Для наших родителей', h1: 'Мы хотим, чтобы родители <em>долгие годы были рядом и здоровы</em>', sub: 'Check-up раз в год — самый простой способ заботы. VIAMED Check-up 360: 75 анализов, УЗИ 2 зон и онко-обследование за один визит. Всё входит в стоимость — 4 900 000 сум.', cta: 'Записать родителей', par_cta: 'Записать родителей' },
      f_recipient: 'Для кого?', recipients: ['Для мамы', 'Для папы', 'Для обоих'],
      recipient_hint: 'Для обоих — отдельный Check-up 360 каждому (4 900 000 сум за каждого).',
      f_gift: '🎁 Хочу оформить как подарочный сертификат',
      gift_faq: ['Как оформить подарочный сертификат?', 'Оставьте заявку — оператор перезвонит и расскажет, как получить сертификат и как оплатить. Родители придут в удобный для них день.'],
      v_parents: { badge: 'Забота о родителях', h1: 'Проверьте здоровье родителей <em>вовремя</em>', sub: 'После 55 многие проблемы долго протекают незаметно. VIAMED Check-up 360: 75 анализов, УЗИ 2 зон и онко-обследование за один визит — 4 900 000 сум.', cta: 'Записать родителей' },
      photo_alt: 'Жамолиддин Жалолович, VIAMED',
      doc_name: 'Жамолиддин Жалолович',
      doc_role: 'Клиника VIAMED, более 20 лет опыта',
      badge: '75 анализов + УЗИ 2 зон',
      h1: 'VIAMED Check-up 360 — <em>проверьте организм</em> со всех сторон',
      sub: 'Многие болезни в начале никак себя не проявляют. За один визит анализы крови, мочи и УЗИ покажут состояние сердца и сосудов, печени, почек, щитовидной железы, обмена сахара и гормонов.',
      cta: 'Записаться на Check-up',
      cta2: 'Что входит?',
      facts: [['flask', '75 лабораторных анализов'], ['scan', 'УЗИ — 2 зоны на выбор'], ['clock', 'Один визит, утром натощак']],
      what_eyebrow: 'Что проверяем',
      what_h2: 'Основные системы в одном месте',
      what_lead: 'Показатели Check-up 360 показывают, как работают основные системы организма, — и помогают вовремя заметить проблему.',
      sys: [
        { icon: 'heart', title: 'Сердце и сосуды', text: 'Свёртываемость (коагулограмма, D-димер), гомоцистеин, маркеры воспаления.' },
        { icon: 'drop', title: 'Печень и почки', text: 'АЛТ, АСТ, билирубин, ГГТ, креатинин, мочевина, СКФ, анализы мочи.' },
        { icon: 'activity', title: 'Обмен сахара', text: 'Глюкоза, инсулин и индекс инсулинорезистентности (HOMA-IR).' },
        { icon: 'shield', title: 'Щитовидная железа и гормоны', text: 'ТТГ, Т3, Т4, АТ-ТПО, половые гормоны — в зависимости от пола.' },
        { icon: 'sun', title: 'Витамины и анемия', text: 'Железо, ферритин, витамины D, B12, B9, общий анализ крови 28 параметров.' },
        { icon: 'search', title: 'Инфекции', text: 'Гепатиты B и C, ВИЧ, сифилис, TORCH, паразиты.' }
      ],
      list_eyebrow: 'Полный список',
      list_h2: 'Состав Check-up 360',
      list_lead: 'Часть анализов (например, половые гормоны, спермограмма, мазок) назначается в зависимости от пола — оператор подскажет при записи.',
      list_total: '75 анализов + УЗИ 2 зон + онко-обследование — 4 900 000 сум',
      n_items: '',
      who_eyebrow: 'Кому',
      who_h2: 'Кому особенно полезно',
      who: [
        { icon: 'calendar', title: 'Давно не проверялись', text: 'Если не помните, когда в последний раз сдавали анализы.' },
        { icon: 'activity', title: 'Есть сахар или давление', text: 'Диабет и высокое давление влияют на другие органы — их тоже важно контролировать.' },
        { icon: 'users', title: 'Хронические болезни в семье', text: 'Если у близких диабет, болезни сердца или щитовидной железы.' },
        { icon: 'clock', title: 'Быстро устаёте', text: 'Хотите понять причину слабости, плохого сна, изменения веса.' },
        { icon: 'heart', title: 'Планируете семью или ребёнка', text: 'Чтобы заранее знать про инфекции, гормоны и общее здоровье.' },
        { icon: 'shield', title: 'Заботитесь о себе и близких', text: 'Полная проверка раз в год — для спокойствия.' }
      ],
      steps_eyebrow: 'Порядок',
      steps_h2: 'Как это проходит',
      steps: [
        ['Оставляете заявку', 'Оператор перезвонит, согласует удобный день и расскажет о подготовке.'],
        ['Приходите утром натощак', 'Сдаёте кровь и мочу, проходите УЗИ — всё за один визит.'],
        ['Результаты', 'Когда результаты будут готовы, мы вам сообщим.']
      ],
      price_t: 'VIAMED Check-up 360',
      sum: 'сум',
      price_items: ['75 лабораторных анализов', 'УЗИ — 2 зоны на ваш выбор', 'Онко-обследование: онкогенетический тест и РЭА', 'Всё за один визит'],
      faq_eyebrow: 'Вопросы',
      faq_h2: 'Частые вопросы',
      faq: [
        ['Как подготовиться?', 'Приходите утром натощак: последний приём пищи — вечером, за 8–12 часов. Чистую воду пить можно. Остальное подскажет оператор.'],
        ['Сколько это занимает?', 'Сдача анализов и УЗИ обычно занимают несколько часов.'],
        ['Когда лучше прийти женщинам?', 'Некоторые гормоны сдают в определённые дни цикла — оператор поможет выбрать удобный день.'],
        ['Что если в анализах будут отклонения?', 'Результаты нужно показать врачу. При необходимости поможем записаться к врачам клиники.'],
        ['Где вы находитесь?', 'Ташкент, Юнусабадский район, ул. Гуллола, 5а.']
      ],
      form_h2: 'Запишитесь на Check-up 360',
      form_lead: 'Оставьте имя и телефон — оператор перезвонит и согласует удобное время.',
      form_points: [['check', '75 анализов + УЗИ 2 зон + онко-обследование'], ['check', 'За один визит'], ['check', 'Ташкент, Юнусабадский район']],
      f_name: 'Ваше имя', e_name: 'Напишите имя',
      f_phone: 'Номер телефона', e_phone: 'Введите номер полностью',
      f_problem: 'Почему хотите провериться? (необязательно)',
      problems: ['Для родителей', 'Профилактика', 'Сахар, диабет', 'Сердце, давление', 'ЖКТ, печень', 'Слабость, усталость', 'Другое'],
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
    source: (params.get('utm_source') || 'checkup-landing').slice(0, 60),
    campaign: (params.get('utm_campaign') || '').slice(0, 80),
    content: (params.get('utm_content') || '').slice(0, 80)
  }
  var parentsMode = params.get('v') === 'ota-ona' || /^oa_/.test(utm.content)
  var giftMode = params.get('v') === 'sovga' || /^sv_/.test(utm.content)
  var gift2 = giftMode && /g2/.test(utm.content)
  var sentName = ''
  function t(k) {
    if (gift2 && C[lang].v_gift2[k] != null) return C[lang].v_gift2[k]
    if (giftMode && C[lang].v_gift[k] != null) return C[lang].v_gift[k]
    if (k === 'faq' && giftMode) return [C[lang].gift_faq].concat(C[lang].faq)
    if (parentsMode && /^(badge|h1|sub|cta)$/.test(k)) return C[lang].v_parents[k]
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
    $('gallery').innerHTML = t('gallery').map(function (g) { return '<figure class="photo-fig"><div class="photo"><img src="img/' + g[0] + '-900.webp" alt="" loading="lazy" width="900" height="600"></div><figcaption>' + esc(g[1]) + '</figcaption></figure>' }).join('')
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
    var rc = $('recipient-chips'), rcur = (rc.querySelector('input:checked') || {}).value
    rc.innerHTML = RECIPIENT_KEYS.map(function (k, i) {
      return '<label class="chip"><input type="radio" name="recipient" value="' + k + '"' + (k === rcur ? ' checked' : '') + '><span>' + esc(t('recipients')[i]) + '</span></label>'
    }).join('')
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
        name: name, phone: '+998' + d, plan: 'checkup',
        problem: (form.querySelector('input[name=problem]:checked') || {}).value || '',
        recipient: (form.querySelector('input[name=recipient]:checked') || {}).value || '',
        gift: !$('f-gift').hidden && $('gift').checked,
        date: $('date').value, slot: (form.querySelector('input[name=slot]:checked') || {}).value || '',
        source: utm.source, campaign: utm.campaign, content: utm.content, website: form.website.value
      })
    }).then(function (r) {
      if (!r.ok) { var er = new Error(String(r.status)); er.status = r.status; throw er }
      sentName = name
      try { if (window.fbq) window.fbq('track', 'Lead', { content_name: 'checkup' }) } catch (e2) {}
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
  if (parentsMode || giftMode) {
    $('f-recipient').hidden = false
    $('f-gift').hidden = false
  }
  if (giftMode) {
    var pi = $('par-img'), pn = gift2 ? 'dasturxon' : 'sovga-konvert'
    if (pi) { pi.src = 'img/' + pn + '-900.webp'; pi.srcset = 'img/' + pn + '-900.webp 900w, img/' + pn + '-1400.webp 1400w' }
    // Sovg'a reklamasida hero'da shifokor emas, oilaviy sovg'a rasmi (CEO, 2026-12-03)
    var hp = document.querySelector('.hero-photo picture'), hn = document.querySelector('.hero-name')
    if (hp) hp.outerHTML = '<img src="img/' + pn + '-v-900.webp" srcset="img/' + pn + '-v-600.webp 600w, img/' + pn + '-v-900.webp 900w" sizes="(min-width:960px) 50vw, 100vw" alt="" width="900" height="1612" style="object-position:50% 30%">'
    if (hn) hn.hidden = true
  }
  if (parentsMode || giftMode) {
    var cur = document.querySelector('#problem-chips input[value=parents]'); if (cur) cur.checked = true
    var sec = $('ota-ona'), nima = $('nima'); if (sec && nima) nima.parentNode.insertBefore(sec, nima)
  }
})()
