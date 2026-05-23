/* ===============================================================
   ДивитоТранс — JavaScript
   =============================================================== */

'use strict';

// URL PHP-бэкенда
const API_URL = './index.php';

/* ===============================================================
   ПРЕЛОАДЕР
   =============================================================== */
(function () {
  const preloader = document.getElementById('preloader');
  const fill = document.getElementById('preloaderFill');
  const pct = document.getElementById('preloaderPct');
  let p = 0;
  const t = setInterval(() => {
    p += Math.random() * 16;
    if (p >= 100) { p = 100; clearInterval(t); setTimeout(() => preloader.classList.add('hidden'), 400); }
    fill.style.width = p + '%';
    pct.textContent = Math.floor(p);
  }, 100);
})();

/* ===============================================================
   ПРОГРЕСС ЧТЕНИЯ + НАВБАР
   =============================================================== */
(function () {
  const readBar = document.getElementById('readBar');
  const navbar = document.getElementById('navbar');
  const backTop = document.getElementById('backToTop');

  window.addEventListener('scroll', () => {
    const h = document.documentElement;
    const scrolled = h.scrollTop / (h.scrollHeight - h.clientHeight);
    readBar.style.width = (scrolled * 100) + '%';
    navbar.classList.toggle('scrolled', window.scrollY > 50);
    backTop.classList.toggle('visible', window.scrollY > 600);
  });

  backTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
})();

/* ===============================================================
   БУРГЕР-МЕНЮ
   =============================================================== */
(function () {
  const burger = document.getElementById('burger');
  const links = document.getElementById('navLinks');
  burger.addEventListener('click', () => links.classList.toggle('open'));
  links.querySelectorAll('a').forEach(a =>
    a.addEventListener('click', () => links.classList.remove('open'))
  );
})();

/* ===============================================================
   ЧАСЫ В НАВБАРЕ
   =============================================================== */
(function () {
  const el = document.getElementById('navClock');
  function tick() {
    const d = new Date();
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    const ss = String(d.getSeconds()).padStart(2, '0');
    el.textContent = `${hh}:${mm}:${ss} МСК`;
  }
  tick();
  setInterval(tick, 1000);
})();

/* ===============================================================
   HERO CANVAS — сеть частиц
   =============================================================== */
(function () {
  const canvas = document.getElementById('heroCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let particles = [];

  function resize() {
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    particles = [];
    const count = Math.min(70, Math.floor(canvas.width / 24));
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        r: Math.random() * 1.8 + 0.4
      });
    }
  }
  resize();
  window.addEventListener('resize', resize);

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
      if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(244,160,0,0.5)';
      ctx.fill();
    });
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.hypot(dx, dy);
        if (dist < 120) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(244,160,0,${0.06 * (1 - dist / 120)})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(draw);
  }
  draw();
})();

/* ===============================================================
   МАРКИЗ — дублирование для бесшовности
   =============================================================== */
(function () {
  const m = document.getElementById('marquee');
  if (m) m.innerHTML += m.innerHTML;
})();

/* ===============================================================
   REVEAL ПРИ СКРОЛЛЕ
   =============================================================== */
(function () {
  const els = document.querySelectorAll(
    '.service, .info-card, .guarantee-block, .t-card, .process-step, .stat-item'
  );
  els.forEach((el, i) => {
    el.classList.add('reveal');
    el.style.transitionDelay = (i % 4 * 0.08) + 's';
  });
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
  }, { threshold: 0.12 });
  els.forEach(el => obs.observe(el));
})();

/* ===============================================================
   СЧЁТЧИКИ СТАТИСТИКИ
   =============================================================== */
(function () {
  const nums = document.querySelectorAll('.stat-num span[data-target]');
  function animate(el) {
    const target = parseInt(el.dataset.target, 10);
    const dur = 1800;
    const start = performance.now();
    function step(now) {
      const prog = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - prog, 3);
      el.textContent = Math.floor(target * eased).toLocaleString('ru');
      if (prog < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  const stats = document.querySelector('.stats');
  if (stats) {
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) { nums.forEach(animate); obs.disconnect(); }
      });
    }, { threshold: 0.4 });
    obs.observe(stats);
  }
})();

/* ===============================================================
   СЧЁТЧИК "СЕЙЧАС В ПУТИ"
   =============================================================== */
(function () {
  const el = document.getElementById('liveShipments');
  if (!el) return;
  let val = 127;
  setInterval(() => {
    val += Math.floor(Math.random() * 5) - 2;
    val = Math.max(110, Math.min(145, val));
    el.textContent = val;
  }, 4000);
})();

/* ===============================================================
   ПРОГРЕСС ТАЙМЛАЙНА
   =============================================================== */
(function () {
  const timeline = document.getElementById('processTimeline');
  if (!timeline) return;
  const steps = timeline.querySelectorAll('.process-step');
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        steps.forEach((s, i) => setTimeout(() => s.classList.add('active'), i * 250));
        timeline.style.setProperty('--progress', '100%');
        obs.disconnect();
      }
    });
  }, { threshold: 0.3 });
  obs.observe(timeline);
})();

/* ===============================================================
   ИНТЕРАКТИВНАЯ КАРТА РОССИИ (SVG)
   =============================================================== */
(function () {
  const svg = document.getElementById('coverageSvg');
  const group = document.getElementById('cityGroup');
  const info = document.getElementById('coverageInfo');
  if (!svg || !group) return;

  // Города: [имя, x, y, хаб?, маршрутов, срок подачи]
  const cities = [
    ['Калининград', 55, 205, false, 4, '4 ч'],
    ['Санкт-Петербург', 185, 135, true, 32, '2 ч'],
    ['Мурманск', 225, 65, false, 6, '6 ч'],
    ['Москва', 255, 220, true, 48, '2 ч'],
    ['Нижний Новгород', 320, 218, false, 18, '3 ч'],
    ['Казань', 390, 228, true, 24, '3 ч'],
    ['Самара', 410, 270, false, 16, '3 ч'],
    ['Уфа', 460, 248, false, 14, '4 ч'],
    ['Волгоград', 345, 315, false, 12, '4 ч'],
    ['Ростов-на-Дону', 295, 350, true, 22, '3 ч'],
    ['Краснодар', 275, 385, false, 18, '3 ч'],
    ['Сочи', 285, 412, false, 8, '5 ч'],
    ['Екатеринбург', 510, 198, true, 28, '2 ч'],
    ['Челябинск', 500, 235, false, 16, '3 ч'],
    ['Пермь', 472, 178, false, 12, '4 ч'],
    ['Омск', 640, 240, false, 14, '4 ч'],
    ['Новосибирск', 730, 250, true, 26, '3 ч'],
    ['Красноярск', 830, 232, true, 18, '4 ч'],
    ['Иркутск', 925, 268, false, 12, '5 ч'],
    ['Якутск', 1020, 178, false, 6, '8 ч'],
    ['Хабаровск', 1095, 300, false, 10, '6 ч'],
    ['Владивосток', 1125, 358, true, 14, '5 ч']
  ];

  cities.forEach(([name, x, y, major, routes, podacha]) => {
    const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    dot.setAttribute('cx', x);
    dot.setAttribute('cy', y);
    dot.setAttribute('r', major ? 5 : 3.5);
    dot.setAttribute('class', 'city-dot' + (major ? ' major' : ''));

    const pulse = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    pulse.setAttribute('cx', x);
    pulse.setAttribute('cy', y);
    pulse.setAttribute('r', 5);
    pulse.setAttribute('class', 'city-pulse');

    const label = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    label.setAttribute('x', x);
    label.setAttribute('y', y - 10);
    label.setAttribute('text-anchor', 'middle');
    label.setAttribute('class', 'city-label');
    label.textContent = name;

    function show() {
      info.querySelector('.ci-label').textContent = 'Город обслуживания';
      info.querySelector('.ci-city').textContent = name;
      const rows = info.querySelectorAll('.ci-row strong');
      rows[0].textContent = major ? 'Хаб' : 'Активен';
      rows[0].style.color = major ? 'var(--yellow)' : 'var(--green)';
      rows[1].textContent = routes + ' направлений';
      rows[2].textContent = podacha;
      document.querySelectorAll('.city-dot').forEach(d => d.classList.remove('active'));
      dot.classList.add('active');
    }
    dot.addEventListener('mouseenter', show);
    dot.addEventListener('click', show);

    group.appendChild(dot);
    group.appendChild(pulse);
    group.appendChild(label);
  });

  // Подсветка маршрутов при наведении
  const routes = svg.querySelectorAll('.route-line');
  routes.forEach(r => {
    r.addEventListener('mouseenter', () => r.classList.add('hi'));
    r.addEventListener('mouseleave', () => r.classList.remove('hi'));
  });
})();

/* ===============================================================
   КАЛЬКУЛЯТОР + ЯНДЕКС.КАРТЫ
   =============================================================== */
const Calc = (function () {
  let routeDistanceKm = 0;     // расстояние по маршруту
  let routeDurationText = '';  // время в пути
  let fromAddress = '';
  let toAddress = '';
  let selectedTruck = { type: 'gazelle', rate: 15, name: 'Газель' };

  let ymap = null;
  let multiRoute = null;
  let clickStage = 0; // 0 = ждём точку A, 1 = ждём точку B

  // ----- ИНИЦИАЛИЗАЦИЯ ЯНДЕКС.КАРТЫ -----
  function initYandexMap() {
    if (typeof ymaps === 'undefined') {
      mapFallback('Карта недоступна. Укажите города вручную в полях выше.');
      return;
    }
    ymaps.ready(() => {
      try {
        ymap = new ymaps.Map('calcMap', {
          center: [58.0, 68.0],
          zoom: 3,
          controls: ['zoomControl', 'geolocationControl']
        }, {
          suppressMapOpenBlock: true
        });

        multiRoute = new ymaps.multiRouter.MultiRoute({
          referencePoints: [],
          params: { routingMode: 'auto' }
        }, {
          boundsAutoApply: true,
          routeActiveStrokeColor: 'f4a000',
          routeActiveStrokeWidth: 5,
          routeStrokeColor: '888888',
          wayPointStartIconColor: '#f4a000',
          wayPointFinishIconColor: '#ffffff',
          pinIconFillColor: '#f4a000'
        });
        ymap.geoObjects.add(multiRoute);

        // Клик по карте — установка точек
        ymap.events.add('click', e => {
          const coords = e.get('coords');
          if (clickStage === 0) {
            setPoint(0, coords);
            clickStage = 1;
            setMapHint('теперь укажите точку B');
          } else {
            setPoint(1, coords);
            clickStage = 0;
            setMapHint('маршрут построен');
          }
        });

        // Когда маршрут построен — берём расстояние
        multiRoute.model.events.add('requestsuccess', () => {
          const active = multiRoute.getActiveRoute();
          if (active) {
            const dist = active.properties.get('distance');
            const dur = active.properties.get('duration');
            routeDistanceKm = Math.round(dist.value / 1000);
            routeDurationText = dur.text;
            updateMapStatus();
            reverseGeocodeBoth();
          }
        });
        multiRoute.model.events.add('requestfail', () => {
          setMapHint('не удалось построить маршрут');
        });

        // Автокомплит адресов
        attachSuggest('calcFromInput', 0);
        attachSuggest('calcToInput', 1);

      } catch (err) {
        console.error('Ошибка инициализации Яндекс.Карты:', err);
        mapFallback('Не удалось загрузить карту. Проверьте API-ключ.');
      }
    });
  }

  function attachSuggest(inputId, pointIndex) {
    try {
      const sv = new ymaps.SuggestView(inputId);
      sv.events.add('select', e => {
        const value = e.get('item').value;
        geocodeAddress(value, pointIndex);
      });
    } catch (e) { /* SuggestView может быть недоступен — не критично */ }

    // Также по Enter
    const input = document.getElementById(inputId);
    input.addEventListener('keydown', ev => {
      if (ev.key === 'Enter') {
        ev.preventDefault();
        if (input.value.trim()) geocodeAddress(input.value.trim(), pointIndex);
      }
    });
  }

  function geocodeAddress(address, pointIndex) {
    ymaps.geocode(address, { results: 1 }).then(res => {
      const obj = res.geoObjects.get(0);
      if (obj) {
        const coords = obj.geometry.getCoordinates();
        setPoint(pointIndex, coords);
        if (pointIndex === 0) { fromAddress = address; clickStage = 1; }
        else { toAddress = address; clickStage = 0; }
      }
    });
  }

  function setPoint(index, coords) {
    const points = multiRoute.model.getReferencePoints();
    if (index === 0) points[0] = coords;
    else points[1] = coords;
    // гарантируем 2 элемента
    const clean = [];
    if (points[0]) clean[0] = points[0];
    if (points[1]) clean[1] = points[1];
    multiRoute.model.setReferencePoints(clean);
  }

  function reverseGeocodeBoth() {
    const points = multiRoute.model.getReferencePoints();
    if (points[0]) {
      ymaps.geocode(points[0], { results: 1 }).then(res => {
        const o = res.geoObjects.get(0);
        if (o) { fromAddress = o.getAddressLine(); document.getElementById('calcFromInput').value = fromAddress; }
      });
    }
    if (points[1]) {
      ymaps.geocode(points[1], { results: 1 }).then(res => {
        const o = res.geoObjects.get(0);
        if (o) { toAddress = o.getAddressLine(); document.getElementById('calcToInput').value = toAddress; }
      });
    }
  }

  function updateMapStatus() {
    document.getElementById('routeKm').textContent =
      routeDistanceKm ? routeDistanceKm.toLocaleString('ru') + ' км' : '—';
    document.getElementById('routeDur').textContent = routeDurationText || '—';
  }

  function setMapHint(text) {
    const h = document.getElementById('mapHint');
    if (h) h.textContent = text;
  }

  function mapFallback(msg) {
    const mapEl = document.getElementById('calcMap');
    if (mapEl) {
      mapEl.style.display = 'flex';
      mapEl.style.alignItems = 'center';
      mapEl.style.justifyContent = 'center';
      mapEl.style.textAlign = 'center';
      mapEl.style.padding = '24px';
      mapEl.innerHTML = '<span style="font-family:var(--f-mono);font-size:0.8rem;color:var(--ink-mute);line-height:1.6">' + msg + '</span>';
    }
  }

  // ----- ВЫБОР ТРАНСПОРТА -----
  function initTruckSelect() {
    document.querySelectorAll('.truck-type').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.truck-type').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        selectedTruck = {
          type: btn.dataset.type,
          rate: parseFloat(btn.dataset.rate),
          name: btn.dataset.name
        };
      });
    });
  }

  // ----- ПОМЕНЯТЬ МЕСТАМИ -----
  function initSwap() {
    document.getElementById('calcSwap').addEventListener('click', () => {
      const a = document.getElementById('calcFromInput');
      const b = document.getElementById('calcToInput');
      [a.value, b.value] = [b.value, a.value];
      [fromAddress, toAddress] = [toAddress, fromAddress];
      if (multiRoute) {
        const points = multiRoute.model.getReferencePoints();
        if (points.length === 2) {
          multiRoute.model.setReferencePoints([points[1], points[0]]);
        }
      }
    });
  }

  // ----- РАСЧЁТ СТОИМОСТИ -----
  function calculate() {
    // Если маршрут по карте не построен — пробуем оценить по введённым городам
    if (!routeDistanceKm) {
      Toast.show('Постройте маршрут на карте: укажите точки A и B', 'error');
      return;
    }

    const weight = parseFloat(document.getElementById('calcWeight').value) || 500;
    const volume = parseFloat(document.getElementById('calcVolume').value) || 2;
    const speed = document.getElementById('calcSpeed').value;
    const insurance = document.getElementById('optInsurance').checked;
    const loading = document.getElementById('optLoading').checked;
    const wrapping = document.getElementById('optWrapping').checked;

    const dist = routeDistanceKm;

    // Базовая стоимость: расстояние × ставка транспорта
    let base = dist * selectedTruck.rate;

    // Надбавки за вес и объём
    const weightCoeff = Math.max(1, weight / 1000 * 0.08 + 1);
    const volumeCoeff = Math.max(1, volume / 20 * 0.08 + 1);
    base *= ((weightCoeff + volumeCoeff) / 2);

    // Скорость доставки
    let days = Math.max(1, Math.ceil(dist / 700));
    let speedLabel = 'Стандарт';
    if (speed === 'express') { base *= 1.3; days = Math.max(1, Math.ceil(days * 0.7)); speedLabel = 'Экспресс'; }
    if (speed === 'economy') { base *= 0.85; days = Math.ceil(days * 1.4); speedLabel = 'Эконом'; }

    base = Math.round(base);

    // Доп. услуги
    let extras = 0;
    if (loading) extras += 3000;
    if (wrapping) extras += 1500;

    const insuranceCost = insurance ? Math.round(base * 0.01) : 0;
    const total = base + extras + insuranceCost;
    const min = Math.round(total * 0.92);
    const max = Math.round(total * 1.08);

    // Вывод
    document.getElementById('calcPlaceholder').classList.add('hidden');
    document.getElementById('calcData').classList.remove('hidden');

    document.getElementById('resultPrice').textContent = total.toLocaleString('ru') + ' ₽';
    document.getElementById('resultRange').textContent =
      `диапазон: ${min.toLocaleString('ru')} – ${max.toLocaleString('ru')} ₽`;
    document.getElementById('rDist').textContent = dist.toLocaleString('ru') + ' км';
    document.getElementById('rTruck').textContent = selectedTruck.name;
    document.getElementById('rTime').textContent =
      days + ' ' + plural(days, ['день', 'дня', 'дней']) +
      (routeDurationText ? ' (~' + routeDurationText + ' в пути)' : '');
    document.getElementById('rType').textContent = speedLabel;

    // Маршрут A → B в мини-карте
    document.getElementById('rmFrom').textContent = shortAddr(fromAddress) || 'Точка A';
    document.getElementById('rmTo').textContent = shortAddr(toAddress) || 'Точка B';

    // График структуры стоимости
    const maxBar = total || 1;
    setBar('bdBase', 'bdBaseBar', base, maxBar);
    setBar('bdExtra', 'bdExtraBar', extras, maxBar);
    setBar('bdIns', 'bdInsBar', insuranceCost, maxBar);

    // Анимация цены
    const priceEl = document.getElementById('resultPrice');
    priceEl.style.transition = 'none';
    priceEl.style.transform = 'scale(1.12)';
    setTimeout(() => {
      priceEl.style.transition = 'transform 0.4s var(--ease)';
      priceEl.style.transform = 'scale(1)';
    }, 30);

    Toast.show('Стоимость рассчитана по маршруту', 'success');

    // Сохраняем для формы заявки
    window._calcResult = {
      from: fromAddress, to: toAddress,
      weight, volume, truck: selectedTruck.name, total, dist
    };
  }

  function setBar(textId, barId, value, max) {
    document.getElementById(textId).textContent = value ? value.toLocaleString('ru') + ' ₽' : '0 ₽';
    const pct = max ? Math.round(value / max * 100) : 0;
    setTimeout(() => { document.getElementById(barId).style.width = pct + '%'; }, 100);
  }

  function shortAddr(addr) {
    if (!addr) return '';
    // Берём город — обычно второй элемент после страны
    const parts = addr.split(',').map(s => s.trim());
    return parts.length > 1 ? parts[1] : parts[0];
  }

  function plural(n, forms) {
    const n10 = n % 10, n100 = n % 100;
    if (n10 === 1 && n100 !== 11) return forms[0];
    if (n10 >= 2 && n10 <= 4 && (n100 < 10 || n100 >= 20)) return forms[1];
    return forms[2];
  }

  // ----- "ОФОРМИТЬ ЭТУ ПЕРЕВОЗКУ" -----
  function initOrderFromCalc() {
    document.getElementById('orderFromCalc').addEventListener('click', () => {
      if (window._calcResult) {
        document.getElementById('orderFrom').value = window._calcResult.from || '';
        document.getElementById('orderTo').value = window._calcResult.to || '';
        document.getElementById('orderWeight').value = window._calcResult.weight || '';
        document.getElementById('orderVolume').value = window._calcResult.volume || '';
        document.getElementById('orderDesc').value =
          `Транспорт: ${window._calcResult.truck}. Маршрут ${window._calcResult.dist} км. ` +
          `Предварительная стоимость: ${window._calcResult.total.toLocaleString('ru')} ₽`;
      }
      document.getElementById('order').scrollIntoView({ behavior: 'smooth' });
    });
  }

  function init() {
    initYandexMap();
    initTruckSelect();
    initSwap();
    initOrderFromCalc();
    document.getElementById('calcBtn').addEventListener('click', calculate);
  }

  return { init };
})();

/* ===============================================================
   ОТСЛЕЖИВАНИЕ ЗАЯВКИ
   =============================================================== */
(function () {
  const input = document.getElementById('trackInput');
  const btn = document.getElementById('trackBtn');
  const result = document.getElementById('trackerResult');
  if (!btn) return;

  const STATUS_LABEL = { new: 'Принята', process: 'В работе', done: 'Доставлена' };
  const STATUS_STAGE = { new: 0, process: 1, done: 2 };

  async function track() {
    const id = input.value.trim().replace(/\D/g, '');
    if (!id) { Toast.show('Введите номер заявки', 'error'); return; }

    btn.textContent = '...';
    btn.disabled = true;

    try {
      const res = await fetch(`${API_URL}?action=track&id=${encodeURIComponent(id)}`);
      const json = await res.json();

      if (json.success && json.data) {
        render(json.data);
      } else {
        result.classList.remove('show');
        Toast.show(json.message || 'Заявка не найдена', 'error');
      }
    } catch (e) {
      Toast.show('Ошибка соединения с сервером', 'error');
    } finally {
      btn.textContent = 'Найти';
      btn.disabled = false;
    }
  }

  function render(d) {
    document.getElementById('trkId').textContent = '#' + String(d.id).padStart(3, '0');
    document.getElementById('trkName').textContent = d.name || '—';
    document.getElementById('trkRoute').textContent =
      (d.from_city || '—') + ' → ' + (d.to_city || '—');
    document.getElementById('trkDate').textContent = d.ship_date || 'не указана';
    document.getElementById('trkCreated').textContent = formatDate(d.created_at);

    const pill = document.getElementById('trkPill');
    pill.textContent = STATUS_LABEL[d.status] || d.status;
    pill.className = 'tracker-status-pill ' + d.status;

    const stage = STATUS_STAGE[d.status] || 0;
    document.querySelectorAll('#trkProgress .tracker-step').forEach((s, i) => {
      s.classList.toggle('complete', i <= stage);
    });

    result.classList.add('show');
  }

  btn.addEventListener('click', track);
  input.addEventListener('keydown', e => { if (e.key === 'Enter') track(); });
})();

/* ===============================================================
   КАРУСЕЛЬ ОТЗЫВОВ
   =============================================================== */
(function () {
  const track = document.getElementById('tTrack');
  const prev = document.getElementById('tPrev');
  const next = document.getElementById('tNext');
  const current = document.getElementById('tCurrent');
  const total = document.getElementById('tTotal');
  if (!track) return;

  const cards = track.children.length;
  let index = 0;

  function perView() {
    if (window.innerWidth <= 600) return 1;
    if (window.innerWidth <= 1024) return 2;
    return 3;
  }

  function update() {
    const pv = perView();
    const maxIndex = Math.max(0, cards - pv);
    if (index > maxIndex) index = maxIndex;
    const card = track.children[0];
    const gap = 24;
    const shift = (card.offsetWidth + gap) * index;
    track.style.transform = `translateX(-${shift}px)`;
    current.textContent = index + 1;
    total.textContent = maxIndex + 1;
  }

  prev.addEventListener('click', () => { index = Math.max(0, index - 1); update(); });
  next.addEventListener('click', () => {
    const maxIndex = Math.max(0, cards - perView());
    index = Math.min(maxIndex, index + 1);
    update();
  });
  window.addEventListener('resize', update);
  update();

  // Автопрокрутка
  setInterval(() => {
    const maxIndex = Math.max(0, cards - perView());
    index = index >= maxIndex ? 0 : index + 1;
    update();
  }, 6000);
})();

/* ===============================================================
   FAQ-АККОРДЕОН
   =============================================================== */
(function () {
  const items = document.querySelectorAll('.faq-item');
  items.forEach(item => {
    const q = item.querySelector('.faq-q');
    q.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      items.forEach(i => i.classList.remove('open'));
      if (!isOpen) item.classList.add('open');
    });
  });
})();

/* ===============================================================
   МАСКА ТЕЛЕФОНА
   =============================================================== */
(function () {
  const phone = document.getElementById('clientPhone');
  if (!phone) return;
  phone.addEventListener('input', e => {
    let v = e.target.value.replace(/\D/g, '');
    if (v.startsWith('8')) v = '7' + v.slice(1);
    if (!v.startsWith('7')) v = '7' + v;
    v = v.slice(0, 11);
    let f = '+7';
    if (v.length > 1) f += ' (' + v.slice(1, 4);
    if (v.length >= 4) f += ') ' + v.slice(4, 7);
    if (v.length >= 7) f += '-' + v.slice(7, 9);
    if (v.length >= 9) f += '-' + v.slice(9, 11);
    e.target.value = f;
  });
})();

/* ===============================================================
   ФОРМА ЗАЯВКИ → PHP API
   =============================================================== */
(function () {
  const form = document.getElementById('orderForm');
  const success = document.getElementById('formSuccess');
  const submitBtn = document.getElementById('submitBtn');
  if (!form) return;

  const dateInput = document.getElementById('orderDate');
  const today = new Date().toISOString().split('T')[0];
  dateInput.min = today;
  dateInput.value = today;

  function resetBtn() {
    submitBtn.disabled = false;
    submitBtn.style.background = '';
    submitBtn.querySelector('.btn-text').textContent = 'Отправить заявку';
  }

  form.addEventListener('submit', async e => {
    e.preventDefault();

    const name = document.getElementById('clientName').value.trim();
    const phone = document.getElementById('clientPhone').value.trim();
    const from = document.getElementById('orderFrom').value.trim();
    const to = document.getElementById('orderTo').value.trim();
    const agree = document.getElementById('agreeTerms').checked;

    if (!name || !phone || !from || !to) {
      Toast.show('Заполните обязательные поля', 'error');
      return;
    }
    if (!agree) {
      Toast.show('Подтвердите согласие на обработку данных', 'error');
      return;
    }

    submitBtn.disabled = true;
    submitBtn.querySelector('.btn-text').textContent = 'Отправка...';

    const data = {
      name, phone, from, to,
      email: document.getElementById('clientEmail').value.trim(),
      company: document.getElementById('clientCompany').value.trim(),
      weight: document.getElementById('orderWeight').value || '',
      volume: document.getElementById('orderVolume').value || '',
      date: document.getElementById('orderDate').value || '',
      desc: document.getElementById('orderDesc').value.trim()
    };

    try {
      const res = await fetch(`${API_URL}?action=submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const json = await res.json();

      if (json.success) {
        submitBtn.style.background = 'var(--green)';
        submitBtn.querySelector('.btn-text').textContent = 'Отправлено';
        setTimeout(() => {
          form.classList.add('hidden');
          success.classList.remove('hidden');
          document.getElementById('newOrderId').textContent =
            '#' + String(json.id || '').padStart(3, '0');
        }, 600);
        Toast.show('Заявка успешно отправлена', 'success');
      } else {
        Toast.show(json.message || 'Ошибка отправки', 'error');
        resetBtn();
      }
    } catch (err) {
      console.error(err);
      Toast.show('Ошибка соединения. Позвоните нам по телефону.', 'error');
      resetBtn();
    }
  });

  document.getElementById('newOrderBtn').addEventListener('click', () => {
    success.classList.add('hidden');
    form.classList.remove('hidden');
    form.reset();
    resetBtn();
    dateInput.value = today;
  });
})();

/* ===============================================================
   TOAST-УВЕДОМЛЕНИЯ
   =============================================================== */
const Toast = (function () {
  function show(msg, type) {
    type = type || 'success';
    const container = document.getElementById('toastContainer');
    const el = document.createElement('div');
    el.className = 'toast ' + type;
    const icon = type === 'success' ? '✓' : '✕';
    el.innerHTML = `<span class="toast-icon">${icon}</span><span>${msg}</span>`;
    container.appendChild(el);
    setTimeout(() => {
      el.style.animation = 'toastOut 0.4s var(--ease) forwards';
      setTimeout(() => el.remove(), 400);
    }, 3200);
  }
  return { show };
})();

/* ===============================================================
   ПЛАВНЫЙ СКРОЛЛ ПО ЯКОРЯМ
   =============================================================== */
(function () {
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const id = a.getAttribute('href').slice(1);
      if (!id) return;
      const el = document.getElementById(id);
      if (el) { e.preventDefault(); el.scrollIntoView({ behavior: 'smooth' }); }
    });
  });
})();

/* ===============================================================
   УТИЛИТЫ
   =============================================================== */
function formatDate(str) {
  if (!str) return '—';
  const d = new Date(str.replace(' ', 'T'));
  if (isNaN(d)) return str;
  return d.toLocaleString('ru', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });
}

/* ===============================================================
   ЗАПУСК
   =============================================================== */
Calc.init();

console.log('%cДивитоТранс', 'font-family:monospace;font-size:1.6rem;color:#f4a000;font-weight:bold');
console.log('%cСистема логистики · готова к работе', 'font-family:monospace;color:#6e6a62');