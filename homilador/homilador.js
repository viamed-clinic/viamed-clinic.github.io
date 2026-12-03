(function () {
  'use strict'
  // Ariza VIAMED CRM'ga tushadi (qiziqish «VIP ведение беременности», manba «Сайт») va operator guruhiga xabar ketadi.
  var API = window.LEAD_API || 'https://viamed.azimboyev.uz/api/v1/public/web-lead'
  var ICONS = {
    check: '<path d="M5 12l5 5L20 7"/>',
    users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/>',
    home: '<path d="M3 10.5L12 3l9 7.5V21a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
    chat: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>'
  }
  function icon(n, s) { s = s || 20; return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[n] || ICONS.check) + '</svg>' }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] }) }
  function $(id) { return document.getElementById(id) }

  // Server WEEKS bilan bir xil kalitlar
  var WEEK_KEYS = ['<10', '10–12', '13–16', '17–20', '20+']
  var C = {
    uz: {
      meta_title: 'Ona va bola — VIP g\'amxo\'rlik | VIAMED',
      hero_alt: 'Homilador ayol uyda xotirjam o\'tiribdi',
      hero_tag: 'Ona va bola — VIP g\'amxo\'rlik',
      hero_tag2: 'Rejalashtirishdan va ilk haftalardan — tug\'ruqgacha',
      badge: 'Birinchi maslahat bepul',
      h1: 'Farzand kutyapsizmi yoki rejalashtiryapsizmi? <em>Ilk haftalardan tug\'ruqgacha</em> yoningizdamiz',
      sub: 'Shifokor kuzatuvi, UZI va skrininglar, NIPT, tahlillar va uyga shifokor chaqiruvi — 9 oy davomida bitta paketda, bitta narx ichida. Har bosqichni o\'zingizning shifokoringiz va koordinatoringiz bilan o\'tasiz.',
      cta: 'Bepul maslahatga yozilish',
      cta2: 'Paketga nimalar kiradi?',
      facts: [['users', 'Akusher-ginekolog va genetik birga kuzatadi'], ['shield', 'Hammasi bitta narx ichida, qo\'shimcha to\'lovsiz'], ['chat', 'Shaxsiy koordinator — savollaringizga Telegramda']],
      prog_eyebrow: 'Dastur',
      prog_h2: 'Rejalashtirishdan tug\'ruqgacha — har bosqich oldindan rejalangan',
      prog_lead: 'Homiladorlikning ilk haftalarida qo\'shilish eng qulay — skrininglar va NIPT hali oldinda. Rejalashtirish bosqichidan ham boshlash mumkin. Tekshiruvlar sanasini koordinator o\'zi eslatadi va yozib qo\'yadi.',
      stages: [
        { when: 'Homiladorlikdan oldin', title: 'Rejalashtirish', items: ['Akusher-ginekolog va genetik maslahati', 'Transvaginal UZI', 'TORCH infeksiyalari (toksoplazma, sitomegalovirus, qizilcha)', 'Gepatit B, C, OIV, sifilis', 'Qon guruhi, koagulogramma, umumiy tahlillar, TTG, ferritin'] },
        { when: '1–13 hafta', title: 'I trimestr', items: ['Akusher-ginekolog ko\'riklari', 'Erta muddatdagi UZI', '12–14 haftalik UZI skrining', 'Biokimyoviy skrining (PAPP-A, b-XGCh)', 'NIPT — Daun, Edvards va Patau sindromlari xavfiga qon tahlili, natijani genetik tushuntiradi'] },
        { when: '14–27 hafta', title: 'II trimestr', items: ['Har oy akusher-ginekolog ko\'rigi', '16–22 haftalik UZI skrining', 'Glyukozaga tolerantlik testi', 'Qon va siydik tahlillari'] },
        { when: '28 haftadan', title: 'III trimestr', items: ['Ko\'riklar tez-tez — tug\'ruqqacha', 'UZI va doppler', 'Infeksiyalarga takroriy tahlillar, koagulogramma', 'Uyga shifokor chaqiruvi — 2 marta'] }
      ],
      one_price: '✓ Ro\'yxatdagi barcha xizmatlar bitta paket narxi ichida — har tashrifda alohida to\'lov yo\'q. Paket narxini birinchi bepul maslahatda, tarkibni sizga moslab aytamiz.',
      not_incl: 'Paketga kirmaydi: tug\'ruqning o\'zi, statsionar, dori-darmonlar va muolajalar, invaziv tekshiruvlar. Kerak bo\'lsa, shifokor oldindan aytadi va narxini kelishamiz.',
      vip_eyebrow: 'VIP',
      vip_h2: 'Navbat va qog\'ozlar bilan emas — o\'zingiz va farzandingiz bilan band bo\'ling',
      vip: [
        { icon: 'chat', title: 'Shaxsiy koordinator', text: 'Har kuni 9:00–21:00 Telegramda javob beradi, qabullarni o\'zi yozadi va eslatadi.' },
        { icon: 'clock', title: 'Navbatsiz qabul', text: 'Belgilangan vaqtda kirasiz — koridorda kutib o\'tirmaysiz.' },
        { icon: 'home', title: 'Uyga shifokor', text: 'Paketda 2 marta uyga shifokor chaqiruvi bor — keyingi oylarda yo\'lga chiqish og\'ir bo\'lganda.' },
        { icon: 'file', title: 'Natijalar telefoningizda', text: 'Tahlil natijalari tayyor bo\'lishi bilan Telegram botga keladi.' },
        { icon: 'heart', title: 'Bir jamoa kuzatadi', text: 'Akusher-ginekolog va genetik sizning holatingizni boshidan biladi — har safar qaytadan tushuntirmaysiz.' },
        { icon: 'calendar', title: 'Oldindan reja', text: 'Qaysi haftada qaysi tekshiruv — hammasi jadvalda, hech narsa esdan chiqmaydi.' }
      ],
      doc_eyebrow: 'Shifokorlar',
      doc_h2: 'Sizni kim kuzatadi',
      doc_lead: 'Homiladorlikni akusher-ginekolog olib boradi, genetik savollar va NIPT natijasini genetik shifokor tushuntiradi.',
      d1_name: 'Zohidova Z. K.', d1_role: 'Akusher-ginekolog',
      d2_name: 'Jamoliddin Jalolovich', d2_role: 'Genetik shifokor',
      consult_alt: 'Shifokor er-xotinga natijalarni tushuntirmoqda',
      steps: [
        ['Ariza qoldirasiz', 'Koordinator qo\'ng\'iroq qilib, qulay vaqtni kelishadi.'],
        ['Bepul birinchi maslahat', 'Akusher-ginekolog va genetik bilan tanishasiz, holatingizni ko\'rib chiqamiz.'],
        ['Shaxsiy reja', 'Muddatingizga qarab tekshiruvlar jadvali va paket narxini aniq aytamiz.'],
        ['Kuzatuv boshlanadi', 'Qolganini koordinator eslatib boradi.']
      ],
      faq_eyebrow: 'Savollar',
      faq_h2: 'Ko\'p beriladigan savollar',
      faq: [
        ['Paket narxi qancha?', 'Paket narxi bitta va oldindan aniq — keyin qo\'shimcha to\'lovlar chiqmaydi. Uni birinchi bepul maslahatda, muddatingiz va tarkibni hisobga olib aytamiz.'],
        ['Homiladorligim boshlangan bo\'lsa ham qo\'shilsam bo\'ladimi?', 'Ha, ayniqsa ilk haftalarda. Qaysi haftada bo\'lsangiz, shu bosqichdan boshlaymiz — paket tarkibi va narxi muddatingizga moslab aytiladi.'],
        ['NIPT nima va nega kerak?', 'Onaning venasidan olinadigan qon tahlili: Daun, Edvards va Patau sindromlari xavfini ko\'rsatadi. Bu skrining — tashxis qo\'ymaydi. Natijani genetik shifokor siz bilan birga ko\'rib chiqadi.'],
        ['Davolash ham kiradimi?', 'Ko\'riklar, tekshiruvlar va shifokor tavsiyalari kiradi. Dori-darmon, muolajalar va statsionar alohida — kerak bo\'lsa, shifokor oldindan aytadi.'],
        ['Tug\'ruq ham shu yerda bo\'ladimi?', 'Yo\'q, tug\'ruq paketga kirmaydi. Tug\'ruqqacha bo\'lgan kuzatuvni olib boramiz va tug\'ruqxonaga barcha natijalaringiz bilan tayyor borasiz.'],
        ['Turmush o\'rtog\'im ham kela oladimi?', 'Albatta. Rejalashtirish bosqichidagi maslahatga birga kelishingizni tavsiya qilamiz.']
      ],
      form_h2: 'Bepul birinchi maslahatga yoziling',
      form_lead: 'Ism va telefoningizni qoldiring — koordinatorimiz qo\'ng\'iroq qilib, qulay vaqtni kelishadi.',
      form_points: [['check', 'Birinchi maslahat bepul'], ['check', 'Paket narxi va tarkibini ochiq aytamiz'], ['check', 'Toshkent, Yunusobod tumani']],
      f_name: 'Ismingiz', e_name: 'Ismingizni yozing',
      f_phone: 'Telefon raqamingiz', e_phone: 'Raqamni to\'liq yozing',
      f_stage: 'Hozir qaysi bosqichdasiz? (ixtiyoriy)',
      stage_plan: 'Rejalashtiryapman', stage_preg: 'Homiladorman',
      weeks: ['10 haftagacha', '10–12 hafta', '13–16 hafta', '17–20 hafta', '20 haftadan ko\'p'],
      f_submit: 'Yozilish', f_sending: 'Yuborilmoqda…',
      f_note: 'Ma\'lumotlaringiz faqat qabulga yozish uchun ishlatiladi.',
      e_send: 'Yuborib bo\'lmadi. Iltimos, qayta urinib ko\'ring yoki qo\'ng\'iroq qiling.',
      e_rate: 'Juda ko\'p urinish. Birozdan keyin qayta urinib ko\'ring.',
      ok_title: 'Rahmat, {name}!',
      ok_text: 'Arizangiz qabul qilindi. Ish vaqtida koordinatorimiz tez orada qo\'ng\'iroq qiladi.',
      alt_tg: '💬 Telegram\'da savol berish',
      foot_about: 'VIAMED — molekulyar genetika klinikasi: tashxisdan natijagacha.',
      foot_license: 'SSV litsenziyasi', foot_license_link: 'Litsenziyani ko\'rish',
      foot_addr: 'Manzil', addr1: 'Toshkent, Yunusobod tumani, Gullola ko\'chasi, 5a-uy',
      foot_contact: 'Bog\'lanish'
    },
    ru: {
      meta_title: 'Мама и малыш — VIP-забота | VIAMED',
      hero_alt: 'Беременная женщина спокойно сидит дома',
      hero_tag: 'Мама и малыш — VIP-забота',
      hero_tag2: 'От планирования и первых недель — до родов',
      badge: 'Первая консультация бесплатно',
      h1: 'Ждёте малыша или планируете? Мы рядом <em>с первых недель до родов</em>',
      sub: 'Наблюдение врача, УЗИ и скрининги, НИПТ, анализы и вызов врача на дом — 9 месяцев в одном пакете, по одной цене. Каждый этап — со своим врачом и личным координатором.',
      cta: 'Записаться на бесплатную консультацию',
      cta2: 'Что входит в пакет?',
      facts: [['users', 'Акушер-гинеколог и генетик ведут вместе'], ['shield', 'Всё в одной цене, без доплат'], ['chat', 'Личный координатор отвечает в Telegram']],
      prog_eyebrow: 'Программа',
      prog_h2: 'От планирования до родов — каждый этап расписан заранее',
      prog_lead: 'Удобнее всего присоединиться в первые недели беременности — скрининги и НИПТ ещё впереди. Можно начать и с планирования. Даты обследований координатор напомнит и запишет сам.',
      stages: [
        { when: 'До беременности', title: 'Планирование', items: ['Консультация акушера-гинеколога и генетика', 'Трансвагинальное УЗИ', 'TORCH-инфекции (токсоплазма, цитомегаловирус, краснуха)', 'Гепатиты B, C, ВИЧ, сифилис', 'Группа крови, коагулограмма, общие анализы, ТТГ, ферритин'] },
        { when: '1–13 неделя', title: 'I триместр', items: ['Осмотры акушера-гинеколога', 'УЗИ на раннем сроке', 'УЗИ-скрининг 12–14 недель', 'Биохимический скрининг (PAPP-A, b-ХГЧ)', 'НИПТ — анализ крови на риск синдромов Дауна, Эдвардса и Патау, результат объяснит генетик'] },
        { when: '14–27 неделя', title: 'II триместр', items: ['Ежемесячный осмотр акушера-гинеколога', 'УЗИ-скрининг 16–22 недель', 'Глюкозотолерантный тест', 'Анализы крови и мочи'] },
        { when: 'С 28 недели', title: 'III триместр', items: ['Осмотры чаще — до самых родов', 'УЗИ и допплер', 'Повторные анализы на инфекции, коагулограмма', 'Вызов врача на дом — 2 раза'] }
      ],
      one_price: '✓ Все услуги из списка входят в одну цену пакета — без оплаты за каждый визит. Цену пакета скажем на первой бесплатной консультации, подобрав состав под вас.',
      not_incl: 'В пакет не входят: сами роды, стационар, лекарства и процедуры, инвазивные исследования. Если понадобится — врач скажет заранее, и мы согласуем стоимость.',
      vip_eyebrow: 'VIP',
      vip_h2: 'Не очереди и бумаги — занимайтесь собой и малышом',
      vip: [
        { icon: 'chat', title: 'Личный координатор', text: 'Ежедневно с 9:00 до 21:00 отвечает в Telegram, сам записывает и напоминает о приёмах.' },
        { icon: 'clock', title: 'Приём без очереди', text: 'Заходите в назначенное время — без ожидания в коридоре.' },
        { icon: 'home', title: 'Врач на дом', text: 'В пакете 2 вызова врача на дом — когда на поздних сроках выезжать тяжело.' },
        { icon: 'file', title: 'Результаты в телефоне', text: 'Как только анализы готовы, они приходят в Telegram-бот.' },
        { icon: 'heart', title: 'Одна команда', text: 'Акушер-гинеколог и генетик знают вашу историю с самого начала — не нужно каждый раз объяснять заново.' },
        { icon: 'calendar', title: 'План заранее', text: 'Какое обследование на какой неделе — всё в графике, ничего не забудется.' }
      ],
      doc_eyebrow: 'Врачи',
      doc_h2: 'Кто будет вас вести',
      doc_lead: 'Беременность ведёт акушер-гинеколог, генетические вопросы и результат НИПТ объясняет врач-генетик.',
      d1_name: 'Зохидова З. К.', d1_role: 'Акушер-гинеколог',
      d2_name: 'Жамолиддин Жалолович', d2_role: 'Врач-генетик',
      consult_alt: 'Врач объясняет результаты супружеской паре',
      steps: [
        ['Оставляете заявку', 'Координатор перезвонит и согласует удобное время.'],
        ['Бесплатная первая консультация', 'Знакомитесь с акушером-гинекологом и генетиком, разбираем вашу ситуацию.'],
        ['Личный план', 'По вашему сроку составляем график обследований и называем точную цену пакета.'],
        ['Начинаем наблюдение', 'Дальше обо всём напомнит координатор.']
      ],
      faq_eyebrow: 'Вопросы',
      faq_h2: 'Частые вопросы',
      faq: [
        ['Сколько стоит пакет?', 'Цена пакета одна и известна заранее — доплат потом не будет. Назовём её на первой бесплатной консультации с учётом срока и состава.'],
        ['Можно присоединиться, если беременность уже наступила?', 'Да, особенно на первых неделях. Начнём с того этапа, на котором вы сейчас, — состав и цену пакета подберём под ваш срок.'],
        ['Что такое НИПТ и зачем он?', 'Анализ крови из вены матери: показывает риск синдромов Дауна, Эдвардса и Патау. Это скрининг — он не ставит диагноз. Результат врач-генетик разберёт вместе с вами.'],
        ['Лечение тоже входит?', 'Входят осмотры, обследования и рекомендации врача. Лекарства, процедуры и стационар — отдельно; если понадобятся, врач скажет заранее.'],
        ['Роды тоже у вас?', 'Нет, роды в пакет не входят. Мы ведём наблюдение до родов, и в роддом вы идёте со всеми результатами на руках.'],
        ['Может ли прийти муж?', 'Конечно. На консультацию по планированию советуем прийти вместе.']
      ],
      form_h2: 'Запишитесь на бесплатную первую консультацию',
      form_lead: 'Оставьте имя и телефон — координатор перезвонит и согласует удобное время.',
      form_points: [['check', 'Первая консультация бесплатно'], ['check', 'Честно назовём цену и состав пакета'], ['check', 'Ташкент, Юнусабадский район']],
      f_name: 'Ваше имя', e_name: 'Напишите имя',
      f_phone: 'Номер телефона', e_phone: 'Введите номер полностью',
      f_stage: 'На каком вы этапе? (необязательно)',
      stage_plan: 'Планирую', stage_preg: 'Я беременна',
      weeks: ['До 10 недель', '10–12 недель', '13–16 недель', '17–20 недель', 'Больше 20 недель'],
      f_submit: 'Записаться', f_sending: 'Отправляем…',
      f_note: 'Ваши данные используются только для записи на приём.',
      e_send: 'Не удалось отправить. Попробуйте ещё раз или позвоните нам.',
      e_rate: 'Слишком много попыток. Попробуйте чуть позже.',
      ok_title: 'Спасибо, {name}!',
      ok_text: 'Заявка принята. В рабочее время координатор скоро перезвонит.',
      alt_tg: '💬 Задать вопрос в Telegram',
      foot_about: 'VIAMED — клиника молекулярной генетики: от диагноза до результата.',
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
    source: (params.get('utm_source') || 'homilador-landing').slice(0, 60),
    campaign: (params.get('utm_campaign') || '').slice(0, 80),
    content: (params.get('utm_content') || '').slice(0, 80)
  }
  var sentName = ''
  function t(k) { var v = C[lang][k]; return v == null ? C.uz[k] : v }
  function checked(name) { return (document.querySelector('input[name=' + name + ']:checked') || {}).value || '' }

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
    $('timeline').innerHTML = t('stages').map(function (s) {
      return '<div class="stage"><span class="when">' + esc(s.when) + '</span><h3>' + esc(s.title) + '</h3><ul>' + s.items.map(function (i) { return '<li>' + esc(i) + '</li>' }).join('') + '</ul></div>'
    }).join('')
    $('vip-cards').innerHTML = t('vip').map(function (c) { return '<div class="card"><div class="ic">' + icon(c.icon, 22) + '</div><h3>' + esc(c.title) + '</h3><p>' + esc(c.text) + '</p></div>' }).join('')
    $('steps').innerHTML = t('steps').map(function (s) { return '<li><b>' + esc(s[0]) + '</b><span>' + esc(s[1]) + '</span></li>' }).join('')
    $('faq').innerHTML = t('faq').map(function (f) { return '<details><summary>' + esc(f[0]) + '</summary><p>' + esc(f[1]) + '</p></details>' }).join('')
    var st = checked('stage'), wk = checked('weeks')
    $('stage-chips').innerHTML = [['plan', t('stage_plan')], ['preg', t('stage_preg')]].map(function (x) {
      return '<label class="chip"><input type="radio" name="stage" value="' + x[0] + '"' + (x[0] === st ? ' checked' : '') + '><span>' + esc(x[1]) + '</span></label>'
    }).join('')
    $('weeks-chips').innerHTML = WEEK_KEYS.map(function (k, i) {
      return '<label class="chip"><input type="radio" name="weeks" value="' + k + '"' + (k === wk ? ' checked' : '') + '><span>' + esc(t('weeks')[i]) + '</span></label>'
    }).join('')
    $('weeks-box').classList.toggle('show', st === 'preg')
    if (sentName) $('ok-title').textContent = t('ok_title').replace('{name}', sentName)
  }

  document.querySelectorAll('[data-lang]').forEach(function (b) {
    b.addEventListener('click', function () { lang = b.dataset.lang; try { localStorage.setItem('vm_lang', lang) } catch (e) {} render() })
  })
  $('stage-chips').addEventListener('change', function () { $('weeks-box').classList.toggle('show', checked('stage') === 'preg') })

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
    var stage = checked('stage'), weeks = stage === 'preg' ? checked('weeks') : ''
    var body = { name: name, phone: '+998' + d, plan: 'homilador', source: utm.source, campaign: utm.campaign, content: utm.content, website: form.website.value }
    if (stage === 'plan') { body.problem = 'planning'; body.pregnant = 'no' }
    if (stage === 'preg') body.pregnant = 'yes'
    if (weeks) body.weeks = weeks
    btn.disabled = true; btn.textContent = t('f_sending')
    fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) {
        if (!r.ok) { var er = new Error(String(r.status)); er.status = r.status; throw er }
        sentName = name
        try { if (window.fbq) window.fbq('track', 'Lead', { content_name: 'homilador_vip' }) } catch (e2) {}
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
