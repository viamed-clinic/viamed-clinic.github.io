(function () {
  'use strict'
  // «Tahlillar narxini bilib oling»: bemor shifokor yozib bergan tahlillar varag'i rasmini (yoki tahlillar ro'yxatini) yuboradi.
  // Ariza VIAMED CRM'ga tushadi (qiziqish «Расчёт по назначению», manba «Сайт»), rasm faqat serverda saqlanadi —
  // operator CRM'da ochib, narx, tayyorgarlik va muddatni aytadi.
  var API = window.LEAD_API || 'https://viamed.azimboyev.uz/api/v1/public/web-lead'
  var MAX_FILES = 5, MAX_SIZE = 10 * 1024 * 1024
  var ICONS = {
    check: '<path d="M5 12l5 5L20 7"/>',
    tag: '<path d="M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L2 12V2h10l8.6 8.6a2 2 0 0 1 0 2.8z"/><circle cx="7" cy="7" r="1.5"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    coffee: '<path d="M18 8h1a4 4 0 0 1 0 8h-1M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4zM6 1v3M10 1v3M14 1v3"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>',
    flask: '<path d="M9 2h6M10 2v6L4 19a2 2 0 0 0 1.7 3h12.6a2 2 0 0 0 1.7-3L14 8V2"/><path d="M7 15h10"/>',
    lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>'
  }
  function icon(n, s) { s = s || 20; return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[n] || ICONS.check) + '</svg>' }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] }) }
  function $(id) { return document.getElementById(id) }

  var C = {
    uz: {
      meta_title: 'Shifokor yozgan tahlillar narxi | VIAMED',
      hero_alt: 'Laboratoriyada qon namunasi olinmoqda',
      hero_tag: 'VIAMED laboratoriyasi',
      hero_tag2: 'Toshkent, Yunusobod tumani',
      badge: 'Bepul va majburiyatsiz',
      h1: 'Shifokor tahlil yozib bersa&nbsp;— <em>topshirishdan oldin narxini bilib oling</em>',
      sub: 'Shifokor yozib bergan varaqni (naznacheniye) rasmga olib yuboring — har bir tahlil narxi, jami summa, qanday tayyorlanish va natija qachon tayyor bo\'lishini aytamiz. Keyin qayerda topshirishni o\'zingiz xotirjam hal qilasiz.',
      cta: 'Varaq rasmini yuborish',
      cta2: 'Qanday ishlaydi?',
      facts: [['tag', 'Aniq narx — topshirishdan oldin'], ['clock', 'Natija qachon tayyor bo\'lishi'], ['shield', 'Hech qanday majburiyat yo\'q']],
      learn_eyebrow: 'Nimani bilib olasiz',
      learn_h2: 'Bitta rasm — to\'rtta javob',
      learn_lead: 'Varaqdagi har bir tahlilni ko\'rib chiqib, sizga quyidagilarni aytamiz:',
      learn: [
        { icon: 'tag', title: 'Narx', text: 'Har bir tahlil narxi va jami summa — kassada kutilmagan qo\'shimcha chiqmaydi.' },
        { icon: 'coffee', title: 'Tayyorgarlik', text: 'Och qoringa kelish kerakmi, qaysi soatgacha, nimadan oldin to\'xtatish kerak.' },
        { icon: 'clock', title: 'Muddat', text: 'Har bir natija qachon tayyor bo\'lishi — bir kunda yoki bir necha kunda.' },
        { icon: 'list', title: 'Bitta tashrifda', text: 'Qaysi tahlillarni bir kelishda topshirish mumkin — vaqtingizni tejaysiz.' }
      ],
      honest: '<b>Muhim:</b> biz shifokoringiz yozgan tahlillarni o\'zgartirmaymiz, qo\'shmaymiz va olib tashlamaymiz. Davolash bo\'yicha savollarni shifokoringiz bilan hal qiling — biz faqat narx, tayyorgarlik va muddat haqida aytamiz.',
      how_eyebrow: 'Qanday ishlaydi',
      how_h2: 'Uch qadam — uydan chiqmasdan',
      consult_alt: 'Shifokor bemorga natijalarni tushuntirmoqda',
      steps: [
        ['Rasmga oling', 'Shifokor yozib bergan varaqni (naznacheniye) telefoningizda rasmga oling yoki tahlillar nomini yozing.'],
        ['Yuboring', 'Ism va telefoningiz bilan shu sahifadan yuboring — bir daqiqa ham ketmaydi.'],
        ['Javob oling', 'Ish vaqtida mutaxassisimiz qo\'ng\'iroq qilib, narx, tayyorgarlik va muddatni aytadi. Qolgan qarorni o\'zingiz qilasiz.']
      ],
      why_eyebrow: 'VIAMED',
      why_h2: 'Nega VIAMED laboratoriyasi',
      why: [
        { icon: 'flask', title: 'Molekulyar genetika klinikasi', text: 'Oddiy tahlillardan tortib PCR va genetik tekshiruvlargacha — bitta joyda.' },
        { icon: 'file', title: 'Natija telefoningizda', text: 'Natija tayyor bo\'lishi bilan Telegram botga keladi — qayta kelishingiz shart emas.' },
        { icon: 'shield', title: 'Litsenziyalangan', text: 'SSV litsenziyasi №1246330. Narxlar oldindan ochiq aytiladi.' },
        { icon: 'lock', title: 'Ma\'lumotlaringiz himoyada', text: 'Varaq rasmi faqat bizning serverda saqlanadi va faqat hisob uchun ishlatiladi.' }
      ],
      faq_eyebrow: 'Savollar',
      faq_h2: 'Ko\'p beriladigan savollar',
      faq: [
        ['Bu pullikmi?', 'Yo\'q, narxni hisoblab berish bepul. Tahlilni bizda topshirish-topshirmaslik — o\'z ixtiyoringiz.'],
        ['Qanday tahlillar narxini bilsa bo\'ladi?', 'Qon, siydik, gormonlar, infeksiyalar, PCR va genetik tahlillar. Qaysi birini bajarishimizni ham ochiq aytamiz.'],
        ['Rasm aniq chiqmasa-chi?', 'Mutaxassisimiz qo\'ng\'iroq qilib aniqlashtiradi. Yoki rasm o\'rniga tahlillar nomini qo\'lda yozib yuboring.'],
        ['Shifokorim yozgan tahlillarni o\'zgartirasizmi?', 'Yo\'q. Shifokor yozgan tahlillar o\'zgarmaydi. Biz faqat narx, tayyorgarlik va muddat haqida aytamiz.'],
        ['Qancha vaqtda javob berasiz?', 'Ish vaqtida — imkon qadar tez. Kechqurun yuborsangiz, ertalab birinchi bo\'lib qo\'ng\'iroq qilamiz.'],
        ['Qayerdasiz?', 'Toshkent, Yunusobod tumani, Gullola ko\'chasi, 5a-uy.']
      ],
      form_h2: 'Tahlillar varag\'ini (naznacheniye) yuboring',
      form_lead: 'Rasm yoki tahlillar ro\'yxati, ism va telefon — shu yetarli. Mutaxassisimiz qo\'ng\'iroq qilib, narxini aytadi.',
      form_points: [['check', 'Bepul, majburiyatsiz'], ['check', 'Narx, tayyorgarlik va muddat'], ['check', 'Rasm faqat hisob uchun ishlatiladi']],
      f_files: 'Shifokor yozgan varaq (naznacheniye) rasmi',
      f_pick: 'Rasmga olish yoki fayl tanlash',
      f_tip: 'Varaqni yorug\' joyda, butunligicha rasmga oling. Bir nechta varaq bo\'lsa — hammasini qo\'shing (5 tagacha).',
      f_or: '— yoki —',
      f_text: 'Tahlillar nomini yozing (ixtiyoriy)',
      f_text_ph: 'Masalan: umumiy qon tahlili, TTG, ferritin, D vitamini',
      f_name: 'Ismingiz', e_name: 'Ismingizni yozing',
      f_phone: 'Telefon raqamingiz', e_phone: 'Raqamni to\'liq yozing',
      f_consent: 'Varaq rasmini narxni hisoblash uchun saqlashga roziman',
      f_submit: 'Narxini bilish', f_sending: 'Yuborilmoqda…',
      f_note: 'Ma\'lumotlaringiz faqat narxni aytish uchun ishlatiladi.',
      e_need: 'Varaq rasmini qo\'shing yoki tahlillar nomini yozing.',
      e_consent: 'Rasmni saqlashga rozilik belgisini qo\'ying.',
      e_send: 'Yuborib bo\'lmadi. Iltimos, qayta urinib ko\'ring yoki qo\'ng\'iroq qiling.',
      e_files: 'Ba\'zi rasmlar yuklanmadi. Qizil belgilanganini olib tashlab, qayta yuboring.',
      e_rate: 'Juda ko\'p urinish. Birozdan keyin qayta urinib ko\'ring.',
      e_max: 'Ko\'pi bilan 5 ta rasm.',
      s_bad_type: 'faqat rasm yoki PDF', s_too_big: 'juda katta', s_failed: 'yuklanmadi', s_sending: 'yuklanmoqda…',
      ok_title: 'Rahmat, {name}!',
      ok_text: 'Tahlillar ro\'yxatingiz qabul qilindi. Ish vaqtida mutaxassisimiz qo\'ng\'iroq qilib, narx, tayyorgarlik va muddatni aytadi.',
      foot_about: 'VIAMED — molekulyar genetika klinikasi va laboratoriyasi.',
      foot_license: 'SSV litsenziyasi', foot_license_link: 'Litsenziyani ko\'rish',
      foot_addr: 'Manzil', addr1: 'Toshkent, Yunusobod tumani, Gullola ko\'chasi, 5a-uy',
      foot_contact: 'Bog\'lanish'
    },
    ru: {
      meta_title: 'Узнайте стоимость назначения | VIAMED',
      hero_alt: 'В лаборатории берут образец крови',
      hero_tag: 'Лаборатория VIAMED',
      hero_tag2: 'Ташкент, Юнусабадский район',
      badge: 'Бесплатно и ни к чему не обязывает',
      h1: 'Врач назначит анализы&nbsp;— <em>узнайте стоимость до сдачи</em>',
      sub: 'Сфотографируйте назначение и отправьте — назовём цену каждого анализа, общую сумму, как подготовиться и когда будет результат. А где сдавать — решите сами, спокойно.',
      cta: 'Отправить назначение',
      cta2: 'Как это работает?',
      facts: [['tag', 'Точная цена — до сдачи'], ['clock', 'Когда будет готов результат'], ['shield', 'Никаких обязательств']],
      learn_eyebrow: 'Что вы узнаете',
      learn_h2: 'Одно фото — четыре ответа',
      learn_lead: 'Разберём каждый анализ из назначения и скажем:',
      learn: [
        { icon: 'tag', title: 'Цена', text: 'Стоимость каждого анализа и общая сумма — без сюрпризов на кассе.' },
        { icon: 'coffee', title: 'Подготовка', text: 'Нужно ли натощак, до которого часа, что отменить заранее.' },
        { icon: 'clock', title: 'Сроки', text: 'Когда будет готов каждый результат — за день или за несколько дней.' },
        { icon: 'list', title: 'За один визит', text: 'Какие анализы можно сдать за один приход — сэкономите время.' }
      ],
      honest: '<b>Важно:</b> мы не меняем, не добавляем и не убираем анализы, назначенные вашим врачом. Вопросы лечения решайте с вашим врачом — мы говорим только о цене, подготовке и сроках.',
      how_eyebrow: 'Как это работает',
      how_h2: 'Три шага — не выходя из дома',
      consult_alt: 'Врач объясняет пациенту результаты',
      steps: [
        ['Сфотографируйте', 'Сфотографируйте лист назначения на телефон или напишите названия анализов.'],
        ['Отправьте', 'Укажите имя и телефон и отправьте с этой страницы — меньше минуты.'],
        ['Получите ответ', 'В рабочее время специалист перезвонит и назовёт цену, подготовку и сроки. Решение — за вами.']
      ],
      why_eyebrow: 'VIAMED',
      why_h2: 'Почему лаборатория VIAMED',
      why: [
        { icon: 'flask', title: 'Клиника молекулярной генетики', text: 'От обычных анализов до ПЦР и генетических исследований — в одном месте.' },
        { icon: 'file', title: 'Результат в телефоне', text: 'Как только результат готов, он приходит в Telegram-бот — приезжать ещё раз не нужно.' },
        { icon: 'shield', title: 'Лицензия', text: 'Лицензия МЗ №1246330. Цены называем открыто и заранее.' },
        { icon: 'lock', title: 'Данные защищены', text: 'Фото назначения хранится только на нашем сервере и используется только для расчёта.' }
      ],
      faq_eyebrow: 'Вопросы',
      faq_h2: 'Частые вопросы',
      faq: [
        ['Это платно?', 'Нет, расчёт стоимости бесплатный. Сдавать ли анализы у нас — решаете вы.'],
        ['Какие назначения можно отправить?', 'Кровь, моча, гормоны, инфекции, ПЦР и генетические анализы. Честно скажем, какие из них мы делаем.'],
        ['А если фото нечёткое?', 'Специалист перезвонит и уточнит. Или вместо фото напишите названия анализов вручную.'],
        ['Вы меняете анализы, назначенные врачом?', 'Нет. Назначение врача не меняется. Мы говорим только о цене, подготовке и сроках.'],
        ['Как быстро ответите?', 'В рабочее время — как можно быстрее. Если отправите вечером, позвоним первым делом утром.'],
        ['Где вы находитесь?', 'Ташкент, Юнусабадский район, ул. Гуллола, 5а.']
      ],
      form_h2: 'Отправьте назначение',
      form_lead: 'Фото или список анализов, имя и телефон — этого достаточно. Специалист перезвонит и назовёт стоимость.',
      form_points: [['check', 'Бесплатно, без обязательств'], ['check', 'Цена, подготовка и сроки'], ['check', 'Фото используется только для расчёта']],
      f_files: 'Фото назначения',
      f_pick: 'Сфотографировать или выбрать файл',
      f_tip: 'Снимайте лист целиком, при хорошем свете. Если листов несколько — добавьте все (до 5).',
      f_or: '— или —',
      f_text: 'Напишите названия анализов (необязательно)',
      f_text_ph: 'Например: общий анализ крови, ТТГ, ферритин, витамин D',
      f_name: 'Ваше имя', e_name: 'Напишите имя',
      f_phone: 'Номер телефона', e_phone: 'Введите номер полностью',
      f_consent: 'Согласен(на) на хранение фото назначения для расчёта стоимости',
      f_submit: 'Узнать стоимость', f_sending: 'Отправляем…',
      f_note: 'Ваши данные используются только для расчёта стоимости.',
      e_need: 'Добавьте фото назначения или напишите названия анализов.',
      e_consent: 'Отметьте согласие на хранение фото.',
      e_send: 'Не удалось отправить. Попробуйте ещё раз или позвоните нам.',
      e_files: 'Часть фото не загрузилась. Уберите отмеченные красным и отправьте снова.',
      e_rate: 'Слишком много попыток. Попробуйте чуть позже.',
      e_max: 'Не больше 5 фото.',
      s_bad_type: 'только фото или PDF', s_too_big: 'слишком большой', s_failed: 'не загрузился', s_sending: 'загружается…',
      ok_title: 'Спасибо, {name}!',
      ok_text: 'Назначение получено. В рабочее время специалист перезвонит и назовёт цену, подготовку и сроки.',
      foot_about: 'VIAMED — клиника и лаборатория молекулярной генетики.',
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
    source: (params.get('utm_source') || 'narx-landing').slice(0, 60),
    campaign: (params.get('utm_campaign') || '').slice(0, 80),
    content: (params.get('utm_content') || '').slice(0, 80)
  }
  // Holat: token 1-qadamdan keyin saqlanadi — rasm yuklanmasa, ariza qayta yaratilmaydi
  var state = { token: '', name: '', files: [], detailsSent: false }
  function t(k) { var v = C[lang][k]; return v == null ? C.uz[k] : v }
  function cards(list) { return list.map(function (c) { return '<div class="card"><div class="ic">' + icon(c.icon, 22) + '</div><h3>' + esc(c.title) + '</h3><p>' + esc(c.text) + '</p></div>' }).join('') }

  function render() {
    document.documentElement.lang = lang
    document.title = t('meta_title')
    document.querySelectorAll('[data-lang]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.lang === lang)) })
    document.querySelectorAll('[data-i18n]').forEach(function (el) { el.textContent = t(el.dataset.i18n) })
    document.querySelectorAll('[data-i18n-html]').forEach(function (el) { el.innerHTML = t(el.dataset.i18nHtml) })
    document.querySelectorAll('[data-i18n-alt]').forEach(function (el) { el.alt = t(el.dataset.i18nAlt) })
    document.querySelectorAll('[data-i18n-ph]').forEach(function (el) { el.placeholder = t(el.dataset.i18nPh) })
    document.querySelectorAll('[data-i18n-list]').forEach(function (el) {
      el.innerHTML = t(el.dataset.i18nList).map(function (x) { return '<li><span class="ic">' + icon(x[0], 18) + '</span><span>' + esc(x[1]) + '</span></li>' }).join('')
    })
    $('learn-cards').innerHTML = cards(t('learn'))
    $('why-cards').innerHTML = cards(t('why'))
    $('steps').innerHTML = t('steps').map(function (s) { return '<li><b>' + esc(s[0]) + '</b><span>' + esc(s[1]) + '</span></li>' }).join('')
    $('faq').innerHTML = t('faq').map(function (f) { return '<details><summary>' + esc(f[0]) + '</summary><p>' + esc(f[1]) + '</p></details>' }).join('')
    renderFiles()
    if (state.name) $('ok-title').textContent = t('ok_title').replace('{name}', state.name)
  }

  document.querySelectorAll('[data-lang]').forEach(function (b) {
    b.addEventListener('click', function () { lang = b.dataset.lang; try { localStorage.setItem('vm_lang', lang) } catch (e) {} render() })
  })

  /* --- Fayllar --- */
  function renderFiles() {
    $('file-list').innerHTML = state.files.map(function (f, i) {
      var st = f.status === 'ok' ? '<span class="st ok">✓</span>'
        : f.status === 'up' ? '<span class="st">' + esc(t('s_sending')) + '</span>'
        : f.error ? '<span class="st bad">' + esc(t(f.error)) + '</span>' : '<span class="st">' + Math.max(1, Math.round(f.file.size / 1024)) + ' KB</span>'
      return '<li><span aria-hidden="true">' + (/pdf/.test(f.file.type) ? '📄' : '🖼') + '</span><span class="nm">' + esc(f.file.name) + '</span>' + st +
        (f.status ? '' : '<button type="button" data-rm="' + i + '" aria-label="✕">✕</button>') + '</li>'
    }).join('')
  }
  $('file-list').addEventListener('click', function (e) {
    var b = e.target.closest('[data-rm]')
    if (b) { state.files.splice(Number(b.dataset.rm), 1); renderFiles() }
  })
  $('files').addEventListener('change', function (e) {
    var list = Array.prototype.slice.call(e.target.files || [])
    alertBox.classList.remove('show')
    list.forEach(function (file) {
      if (state.files.length >= MAX_FILES) return showError(t('e_max'))
      var item = { file: file }
      if (!/^image\//.test(file.type) && file.type !== 'application/pdf' && !/\.(pdf|heic|heif|jpe?g|png|webp)$/i.test(file.name)) item.error = 's_bad_type'
      else if (file.size > MAX_SIZE && !/^image\/(jpeg|png|webp)$/.test(file.type)) item.error = 's_too_big'
      state.files.push(item)
    })
    e.target.value = ''
    renderFiles()
  })

  // Telefondan olingan katta rasmlarni kichraytiramiz (o'qilishi saqlanadi, yuklash tezlashadi)
  function shrink(file) {
    if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size < 1.5 * 1024 * 1024 || !window.createImageBitmap) return Promise.resolve(file)
    return createImageBitmap(file).then(function (bmp) {
      var k = Math.min(1, 2400 / Math.max(bmp.width, bmp.height))
      var c = document.createElement('canvas')
      c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k)
      c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height)
      return new Promise(function (res) { c.toBlob(function (b) { res(b && b.size < file.size ? b : file) }, 'image/jpeg', 0.85) })
    }).catch(function () { return file })
  }
  function uploadOne(item) {
    item.status = 'up'; renderFiles()
    return shrink(item.file).then(function (blob) {
      if (blob.size > MAX_SIZE) throw Object.assign(new Error('big'), { key: 's_too_big' })
      var name = blob === item.file ? item.file.name : item.file.name.replace(/\.[^.]+$/, '') + '.jpg'
      return fetch(API + '/file?token=' + encodeURIComponent(state.token) + '&name=' + encodeURIComponent(name), {
        method: 'POST', headers: { 'Content-Type': 'application/octet-stream' }, body: blob
      })
    }).then(function (r) {
      if (!r.ok) throw Object.assign(new Error(String(r.status)), { key: r.status === 415 ? 's_bad_type' : r.status === 413 ? 's_too_big' : 's_failed' })
      item.status = 'ok'
    }).catch(function (e) { item.status = ''; item.error = e.key || 's_failed'; item.failed = true })
      .then(renderFiles)
  }

  function post(path, body) {
    return fetch(API + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) {
        return r.json().catch(function () { return {} }).then(function (j) {
          if (!r.ok) { var er = new Error(j.message || String(r.status)); er.status = r.status; throw er }
          return j
        })
      })
  }

  /* --- Telefon --- */
  var phone = $('phone')
  function digits(v) { var d = v.replace(/\D/g, ''); if (d.indexOf('998') === 0) d = d.slice(3); return d.slice(0, 9) }
  function fmt(d) { var o = '+998'; if (d.length) o += ' ' + d.slice(0, 2); if (d.length > 2) o += ' ' + d.slice(2, 5); if (d.length > 5) o += ' ' + d.slice(5, 7); if (d.length > 7) o += ' ' + d.slice(7, 9); return o }
  phone.addEventListener('focus', function () { if (!phone.value) phone.value = '+998 ' })
  phone.addEventListener('input', function () { phone.value = fmt(digits(phone.value)); $('f-phone').classList.remove('bad') })
  $('name').addEventListener('input', function () { $('f-name').classList.remove('bad') })

  /* --- Yuborish: ariza → rozilik + matn → rasmlar → operatorlarga xabar --- */
  var form = $('lead-form'), alertBox = $('form-alert'), btn = $('submit')
  function showError(msg) { alertBox.textContent = msg; alertBox.classList.add('show') }
  form.addEventListener('submit', function (e) {
    e.preventDefault()
    alertBox.classList.remove('show')
    var name = form.name.value.trim(), d = digits(phone.value), text = $('details').value.trim(), ok = true
    var usable = state.files.filter(function (f) { return !f.error || f.failed })
    if (!usable.length && !text) return showError(t('e_need'))
    if (name.length < 2) { $('f-name').classList.add('bad'); ok = false }
    if (d.length !== 9) { $('f-phone').classList.add('bad'); ok = false }
    if (!ok) { (name.length < 2 ? form.name : phone).focus(); return }
    if (!$('consent').checked) return showError(t('e_consent'))
    state.files.forEach(function (f) { if (f.failed) { f.error = ''; f.failed = false } })
    var pending = state.files.filter(function (f) { return !f.error && f.status !== 'ok' })
    btn.disabled = true; btn.textContent = t('f_sending')
    var first = state.token ? Promise.resolve({ token: state.token })
      : post('', { name: name, phone: '+998' + d, plan: 'narx', source: utm.source, campaign: utm.campaign, content: utm.content, website: form.website.value })
    first.then(function (j) {
      if (!j.token) throw new Error('no token') // bot tuzog'i
      state.token = j.token; state.name = name
      return state.detailsSent ? null : post('/details', { token: state.token, text: text, consent: true }).then(function () { state.detailsSent = true })
    }).then(function () {
      return pending.reduce(function (p, item) { return p.then(function () { return uploadOne(item) }) }, Promise.resolve())
    }).then(function () {
      if (state.files.some(function (f) { return f.failed })) { showError(t('e_files')); return }
      return post('/complete', { token: state.token }).catch(function () {}).then(function () {
        try { if (window.fbq) window.fbq('track', 'Lead', { content_name: 'tahlillar_narxi' }) } catch (e2) {}
        $('ok-title').textContent = t('ok_title').replace('{name}', name)
        $('form-box').classList.add('sent')
        $('form-box').scrollIntoView({ behavior: 'smooth', block: 'start' })
      })
    }).catch(function (err) {
      showError(err.status === 429 ? t('e_rate') : err.status === 410 ? err.message : t('e_send'))
    }).then(function () { btn.disabled = false; btn.textContent = t('f_submit') })
  })

  var sticky = $('sticky'), heroGone = false, formSeen = false
  function upd() { sticky.classList.toggle('show', heroGone && !formSeen) }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { heroGone = !es[0].isIntersecting; upd() }).observe(document.querySelector('.hero'))
    new IntersectionObserver(function (es) { formSeen = es[0].isIntersecting; upd() }, { threshold: .15 }).observe($('yuborish'))
  }
  render()
})()
