(function () {
  'use strict'
  // Ariza VIAMED CRM'ga tushadi (qiziqish «Плазмаферез», manba «Сайт») va operator guruhiga xabar ketadi.
  var API = window.LEAD_API || 'https://viamed.azimboyev.uz/api/v1/public/web-lead'
  var ICONS = {
    check: '<path d="M5 12l5 5L20 7"/>',
    drop: '<path d="M12 2.7l5.7 5.6a8 8 0 1 1-11.3 0z"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>',
    users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="M21 21l-4.3-4.3"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>'
  }
  function icon(n, s) { s = s || 20; return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[n] || ICONS.check) + '</svg>' }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] }) }
  function $(id) { return document.getElementById(id) }

  var PROBLEM_KEYS = ['allergy', 'skin', 'autoimmune', 'lipids', 'planning', 'repeat', 'other']
  var C = {
    uz: {
      meta_title: 'Plazmaferez — VIAMED',
      photo_alt: 'Jamoliddin Jalolovich, VIAMED',
      doc_name: 'Jamoliddin Jalolovich va jamoasi',
      doc_role: 'VIAMED klinikasi',
      badge: 'Birinchi maslahat bepul',
      h1: 'Plazmaferez — <em>membranali usulda</em>, shifokor nazoratida',
      sub: 'Surunkali allergiya, teri muammolari, autoimmun holatlar va qonda yog\'lar yuqori bo\'lganda shifokor tavsiya qilishi mumkin bo\'lgan muolaja. Kerakmi-yo\'qmi — shifokor ko\'rikdan keyin aytadi.',
      cta: 'Bepul maslahatga yozilish',
      cta2: 'Kimga kerak bo\'lishi mumkin?',
      facts: [['shield', 'Membranali apparat, bir martalik to\'plamlar'], ['users', 'Jamoliddin Jalolovich jamoasi'], ['clock', '1 muolaja ~1,5–2 soat']],
      what_eyebrow: 'Bu nima',
      what_h2: 'Plazmaferez qanday o\'tadi?',
      what: [
        'Qon venadan olinib, maxsus membranali filtrdan o\'tkaziladi. Filtr plazmadagi ortiqcha moddalarning bir qismini — masalan, ayrim antitanachalar, yallig\'lanish moddalari, ortiqcha yog\'larni — ushlab qoladi, qon hujayralari esa tanaga qaytariladi.',
        'Muolaja vaqtida siz yotgan holatda bo\'lasiz, jarayonni shifokor va hamshira doimiy kuzatib turadi. Barcha naycha va filtrlar bir martalik.',
        'Plazmaferez asosiy davolashning o\'rnini bosmaydi — u shifokor belgilagan davoga qo\'shimcha usul. Nechta muolaja kerakligini shifokor tahlillaringizga qarab aytadi.'
      ],
      who_eyebrow: 'Ko\'rsatmalar',
      who_h2: 'Shifokor qachon tavsiya qilishi mumkin',
      who_lead: 'Bu holatlarda plazmaferez yordam berishi mumkin. Lekin har kimga ham kerak emas — avval maslahat va tahlillar.',
      who: [
        { icon: 'drop', title: 'Surunkali allergiya', text: 'Uzoq davom etadigan allergik toshmalar, eshakemi, allergik dermatit — dori bilan yaxshi nazorat qilinmayotganda.' },
        { icon: 'heart', title: 'Teri muammolari', text: 'Ayrim surunkali teri kasalliklarida asosiy davoga qo\'shimcha sifatida.' },
        { icon: 'shield', title: 'Autoimmun holatlar', text: 'Immun tizim o\'z to\'qimalariga qarshi ishlaganda — revmatolog yoki boshqa shifokor davosi bilan birga.' },
        { icon: 'search', title: 'Qonda yog\'lar juda yuqori', text: 'Xolesterin yoki triglitseridlar dori va parhezga qaramay yuqori qolganda.' },
        { icon: 'calendar', title: 'Homiladorlikka tayyorgarlik', text: 'Ayrim holatlarda, oldingi homiladorlik muammolaridan keyin — shifokor ko\'rsatmasi bilan.' }
      ],
      contra: 'Hamma uchun ham mumkin emas: qon ivishi buzilganda, kuchli kamqonlikda, qon bosimi juda past bo\'lganda, o\'tkir infeksiya va isitmada muolaja qilinmaydi. Shuning uchun birinchi navbatda shifokor ko\'rigi.',
      steps_eyebrow: 'Tartib',
      steps_h2: 'Qanday boshlanadi',
      steps: [
        ['Ariza qoldirasiz', 'Operatorimiz qo\'ng\'iroq qilib, qulay vaqtni kelishadi.'],
        ['Bepul maslahat', 'Shifokor shikoyat va tahlillaringizni ko\'rib, plazmaferez sizga kerakmi-yo\'qmi aytadi.'],
        ['Tahlillar', 'Kerak bo\'lsa, muolajadan oldingi qon tahlillari.'],
        ['Muolaja', 'Membranali apparatda ~1,5–2 soat, shifokor nazoratida. Kurs soni — individual.']
      ],
      price_t: '1 muolaja narxi',
      sum: 'so\'m',
      price_items: ['Birinchi shifokor maslahati — bepul', 'Bir martalik membranali filtr va to\'plam', 'Muolaja davomida shifokor va hamshira nazorati'],
      faq_eyebrow: 'Savollar',
      faq_h2: 'Ko\'p beriladigan savollar',
      faq: [
        ['Og\'riqlimi?', 'Faqat venaga igna qo\'yilganda — oddiy qon topshirgandek. Muolajaning o\'zi og\'riqsiz.'],
        ['Necha marta kerak?', 'Holatga qarab: ko\'pincha bir necha muolajadan iborat kurs. Aniq sonini shifokor tahlillaringizga qarab aytadi.'],
        ['Bir martada natija bo\'ladimi?', 'Kafolat bera olmaymiz — natija holatga bog\'liq. Shifokor maslahatda nimani kutish mumkinligini ochiq aytadi.'],
        ['Ishga qaytish mumkinmi?', 'Odatda ha, muolajadan keyin bir oz dam olib, o\'sha kuni odatiy hayotga qaytasiz.'],
        ['Qanday tayyorlanish kerak?', 'Yengil nonushta qiling, ko\'proq suv iching, ichayotgan dorilaringiz ro\'yxatini olib keling. Qolganini maslahatda aytamiz.']
      ],
      form_h2: 'Bepul maslahatga yoziling',
      form_lead: 'Ism va telefoningizni qoldiring — operatorimiz qo\'ng\'iroq qilib, qulay vaqtni kelishadi.',
      form_points: [['check', 'Birinchi maslahat bepul'], ['check', 'Kerak bo\'lmasa — ochiq aytamiz'], ['check', 'Toshkent, Yunusobod tumani']],
      f_name: 'Ismingiz', e_name: 'Ismingizni yozing',
      f_phone: 'Telefon raqamingiz', e_phone: 'Raqamni to\'liq yozing',
      f_problem: 'Nima bezovta qilyapti? (ixtiyoriy)',
      problems: ['Allergiya, toshma', 'Teri muammolari', 'Autoimmun kasallik', 'Xolesterin yuqori', 'Homiladorlikka tayyorgarlik', 'Takroriy kurs', 'Boshqa'],
      f_submit: 'Yozilish', f_sending: 'Yuborilmoqda…',
      f_note: 'Ma\'lumotlaringiz faqat qabulga yozish uchun ishlatiladi.',
      e_send: 'Yuborib bo\'lmadi. Iltimos, qayta urinib ko\'ring yoki qo\'ng\'iroq qiling.',
      e_rate: 'Juda ko\'p urinish. Birozdan keyin qayta urinib ko\'ring.',
      ok_title: 'Rahmat, {name}!',
      ok_text: 'Arizangiz qabul qilindi. Ish vaqtida operatorimiz tez orada qo\'ng\'iroq qiladi.',
      alt_tg: '💬 Telegram\'da savol berish',
      foot_about: 'VIAMED — molekulyar genetika klinikasi: tashxisdan natijagacha.',
      foot_license: 'SSV litsenziyasi', foot_license_link: 'Litsenziyani ko\'rish',
      foot_addr: 'Manzil', addr1: 'Toshkent, Yunusobod tumani, Gullola ko\'chasi, 5a-uy',
      foot_contact: 'Bog\'lanish'
    },
    ru: {
      meta_title: 'Плазмаферез — VIAMED',
      photo_alt: 'Жамолиддин Жалолович, VIAMED',
      doc_name: 'Жамолиддин Жалолович и команда',
      doc_role: 'Клиника VIAMED',
      badge: 'Первая консультация бесплатно',
      h1: 'Плазмаферез — <em>мембранным методом</em>, под контролем врача',
      sub: 'Процедура, которую врач может рекомендовать при хронической аллергии, кожных проблемах, аутоиммунных состояниях и высоких жирах в крови. Нужна ли она вам — врач скажет после осмотра.',
      cta: 'Записаться на бесплатную консультацию',
      cta2: 'Кому может помочь?',
      facts: [['shield', 'Мембранный аппарат, одноразовые наборы'], ['users', 'Команда Жамолиддина Жалоловича'], ['clock', '1 процедура ~1,5–2 часа']],
      what_eyebrow: 'Что это',
      what_h2: 'Как проходит плазмаферез?',
      what: [
        'Кровь из вены проходит через специальный мембранный фильтр. Фильтр задерживает часть лишних веществ плазмы — например, некоторые антитела, медиаторы воспаления, избыток жиров, — а клетки крови возвращаются в организм.',
        'Во время процедуры вы лежите, врач и медсестра постоянно наблюдают за процессом. Все трубки и фильтры одноразовые.',
        'Плазмаферез не заменяет основное лечение — это дополнение к терапии, назначенной врачом. Сколько процедур нужно, врач скажет по вашим анализам.'
      ],
      who_eyebrow: 'Показания',
      who_h2: 'Когда врач может рекомендовать',
      who_lead: 'В этих случаях плазмаферез может помочь. Но он нужен не всем — сначала консультация и анализы.',
      who: [
        { icon: 'drop', title: 'Хроническая аллергия', text: 'Длительные аллергические высыпания, крапивница, аллергический дерматит — когда лекарства плохо помогают.' },
        { icon: 'heart', title: 'Кожные проблемы', text: 'При некоторых хронических заболеваниях кожи — как дополнение к основному лечению.' },
        { icon: 'shield', title: 'Аутоиммунные состояния', text: 'Когда иммунитет работает против собственных тканей — вместе с лечением ревматолога или другого врача.' },
        { icon: 'search', title: 'Очень высокие жиры в крови', text: 'Холестерин или триглицериды остаются высокими несмотря на лекарства и диету.' },
        { icon: 'calendar', title: 'Подготовка к беременности', text: 'В отдельных случаях, после проблем в прошлых беременностях — по назначению врача.' }
      ],
      contra: 'Подходит не всем: процедуру не проводят при нарушении свёртываемости крови, выраженной анемии, очень низком давлении, острой инфекции и температуре. Поэтому сначала — осмотр врача.',
      steps_eyebrow: 'Порядок',
      steps_h2: 'С чего начать',
      steps: [
        ['Оставляете заявку', 'Оператор перезвонит и согласует удобное время.'],
        ['Бесплатная консультация', 'Врач посмотрит жалобы и анализы и скажет, нужен ли вам плазмаферез.'],
        ['Анализы', 'При необходимости — анализы крови перед процедурой.'],
        ['Процедура', 'На мембранном аппарате ~1,5–2 часа под контролем врача. Количество — индивидуально.']
      ],
      price_t: 'Стоимость 1 процедуры',
      sum: 'сум',
      price_items: ['Первая консультация врача — бесплатно', 'Одноразовый мембранный фильтр и набор', 'Наблюдение врача и медсестры во время процедуры'],
      faq_eyebrow: 'Вопросы',
      faq_h2: 'Частые вопросы',
      faq: [
        ['Это больно?', 'Только укол в вену — как при сдаче крови. Сама процедура безболезненна.'],
        ['Сколько процедур нужно?', 'Зависит от состояния: обычно курс из нескольких процедур. Точное число врач скажет по анализам.'],
        ['Будет ли результат с первого раза?', 'Гарантировать не можем — результат зависит от состояния. Врач честно скажет на консультации, чего ожидать.'],
        ['Можно ли потом на работу?', 'Обычно да: немного отдохнув после процедуры, вы в тот же день возвращаетесь к обычной жизни.'],
        ['Как подготовиться?', 'Лёгкий завтрак, больше воды, список принимаемых лекарств. Остальное расскажем на консультации.']
      ],
      form_h2: 'Запишитесь на бесплатную консультацию',
      form_lead: 'Оставьте имя и телефон — оператор перезвонит и согласует удобное время.',
      form_points: [['check', 'Первая консультация бесплатно'], ['check', 'Если не нужно — скажем честно'], ['check', 'Ташкент, Юнусабадский район']],
      f_name: 'Ваше имя', e_name: 'Напишите имя',
      f_phone: 'Номер телефона', e_phone: 'Введите номер полностью',
      f_problem: 'Что беспокоит? (необязательно)',
      problems: ['Аллергия, высыпания', 'Кожные проблемы', 'Аутоиммунное заболевание', 'Высокий холестерин', 'Подготовка к беременности', 'Повторный курс', 'Другое'],
      f_submit: 'Записаться', f_sending: 'Отправляем…',
      f_note: 'Ваши данные используются только для записи на приём.',
      e_send: 'Не удалось отправить. Попробуйте ещё раз или позвоните нам.',
      e_rate: 'Слишком много попыток. Попробуйте чуть позже.',
      ok_title: 'Спасибо, {name}!',
      ok_text: 'Заявка принята. В рабочее время оператор скоро перезвонит.',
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
    source: (params.get('utm_source') || 'plazma-landing').slice(0, 60),
    campaign: (params.get('utm_campaign') || '').slice(0, 80),
    content: (params.get('utm_content') || '').slice(0, 80)
  }
  var sentName = ''
  function t(k) { var v = C[lang][k]; return v == null ? C.uz[k] : v }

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
    $('what').innerHTML = t('what').map(function (p) { return '<p class="lead">' + esc(p) + '</p>' }).join('')
    $('who-cards').innerHTML = t('who').map(function (c) { return '<div class="card"><div class="ic">' + icon(c.icon, 22) + '</div><h3>' + esc(c.title) + '</h3><p>' + esc(c.text) + '</p></div>' }).join('')
    $('steps').innerHTML = t('steps').map(function (s) { return '<li><b>' + esc(s[0]) + '</b><span>' + esc(s[1]) + '</span></li>' }).join('')
    $('faq').innerHTML = t('faq').map(function (f) { return '<details><summary>' + esc(f[0]) + '</summary><p>' + esc(f[1]) + '</p></details>' }).join('')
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
        name: name, phone: '+998' + d, plan: 'plazma',
        problem: (form.querySelector('input[name=problem]:checked') || {}).value || '',
        source: utm.source, campaign: utm.campaign, content: utm.content, website: form.website.value
      })
    }).then(function (r) {
      if (!r.ok) { var er = new Error(String(r.status)); er.status = r.status; throw er }
      sentName = name
      try { if (window.fbq) window.fbq('track', 'Lead', { content_name: 'plazmaferez' }) } catch (e2) {}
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
