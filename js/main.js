/* ============================================================
   main.js — логика сайта ООО НПВФ «Интерсофт» (чистый JS)
   1. Мобильное меню-бургер (< 640px) с a11y и Esc
   2. Переключатель ролей на главной странице
   3. Живой фильтр кейсов по отраслям
   4. Мини-подборщик решения 1С на странице «Услуги»
   5. FAQ-аккордеон
   6. Валидация форм, маска телефона, honeypot и редирект на thanks.html
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  initBurgerMenu();
  initRoleSwitcher();
  initCaseFilter();
  initSolutionPicker();
  initFaqAccordion();
  initLeadForms();
  initThanksPage();
});

/* --- 1. Мобильное бургер-меню (< 640px) --- */
function initBurgerMenu() {
  const burger = document.getElementById('burgerBtn');
  const mobileMenu = document.getElementById('mobileMenu');
  if (!burger || !mobileMenu) return;

  const setOpen = (isOpen) => {
    burger.setAttribute('aria-expanded', String(isOpen));
    mobileMenu.classList.toggle('is-open', isOpen);
    document.body.classList.toggle('no-scroll', isOpen);
  };

  burger.addEventListener('click', () => {
    const currentlyOpen = burger.getAttribute('aria-expanded') === 'true';
    setOpen(!currentlyOpen);
  });

  // Закрытие по клику на затемнённый фон
  mobileMenu.addEventListener('click', (e) => {
    if (e.target === mobileMenu) setOpen(false);
  });

  // Закрытие по клику на пункт меню
  mobileMenu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setOpen(false));
  });

  // Закрытие по клавише Escape и при расширении окна >= 640px
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setOpen(false);
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth >= 640) setOpen(false);
  });
}

/* --- 2. Переключатель «Вход по ролям» на главной --- */
function initRoleSwitcher() {
  const buttons = document.querySelectorAll('[data-role-btn]');
  const titleEl = document.getElementById('roleTitle');
  const textEl = document.getElementById('roleText');
  const caseNameEl = document.getElementById('roleCaseName');
  const caseResultEl = document.getElementById('roleCaseResult');
  const ctaLinkEl = document.getElementById('roleCtaLink');
  const hiddenRoleInput = document.getElementById('leadRoleInput');

  if (!buttons.length || !titleEl) return;

  const ROLES = {
    director: {
      title: '1С:ERP и управленческий учёт для руководителей и ИТ-директоров',
      text: 'Объединяем разрозненные базы бухгалтерии, склада и производства в единую систему. Начинаем с бесплатного предпроектного обследования со сроками и сметой.',
      caseName: 'Кейс: ГК «Атисс» (5 производственных предприятий)',
      caseResult: '−20% сроков заказов, −5% себестоимости, +15% выпуска продукции.',
      href: 'services.html#erp',
      cta: 'Подобрать внедрение 1С →'
    },
    accountant: {
      title: 'Сопровождение 1С:ИТС, отчётность и распознавание первички',
      text: 'Убираем ручной ввод накладных и страх ошибок в отчётности. Прямая линия консультаций внутри 1С отвечает за минуты, а бухобслуживание стартует от 1 200 ₽/мес.',
      caseName: 'Сервис: 1С:Распознавание первичных документов',
      caseResult: '250 страниц бесплатно на тест • загрузка УПД со сканов и фото за секунды.',
      href: 'service-ocr.html',
      cta: 'Смотреть сервис распознавания →'
    },
    clinic: {
      title: 'Автоматизация медицинских клиник и центров ВРТ (ЭКО)',
      text: 'Центр компетенции 1С по медицине со штатным врачом в команде. Оцифровываем электронные карты, эмбриологию, криохранилище до соломины и интеграцию с ЛИС Helix.',
      caseName: 'Кейс: Клиника репродукции «Эмбрио» (60 рабочих мест)',
      caseResult: '−60% ошибок регистратуры, +70% к скорости медицинской отчётности.',
      href: 'service-vrt.html',
      cta: 'Открыть решение для клиник ВРТ →'
    }
  };

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-role-btn');
      const data = ROLES[key];
      if (!data) return;

      buttons.forEach((b) => {
        b.classList.toggle('is-active', b === btn);
        b.setAttribute('aria-pressed', String(b === btn));
      });

      titleEl.textContent = data.title;
      textEl.textContent = data.text;
      caseNameEl.textContent = data.caseName;
      caseResultEl.textContent = data.caseResult;
      ctaLinkEl.setAttribute('href', data.href);
      ctaLinkEl.textContent = data.cta;
      if (hiddenRoleInput) hiddenRoleInput.value = btn.textContent.trim();
    });
  });
}

/* --- 3. Фильтр кейсов по отраслям (index.html и cases.html) --- */
function initCaseFilter() {
  const filterBars = document.querySelectorAll('[data-case-filter]');
  filterBars.forEach((bar) => {
    const targetId = bar.getAttribute('data-case-filter');
    const grid = document.getElementById(targetId);
    if (!grid) return;

    const btns = bar.querySelectorAll('[data-filter]');
    const cards = grid.querySelectorAll('[data-industry]');

    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const value = btn.getAttribute('data-filter');
        btns.forEach((b) => b.classList.toggle('is-active', b === btn));

        cards.forEach((card) => {
          const ind = card.getAttribute('data-industry');
          const match = value === 'all' || ind === value;
          card.classList.toggle('is-hidden', !match);
        });
      });
    });
  });
}

/* --- 4. Интерактивный подборщик 1С на странице services.html --- */
function initSolutionPicker() {
  const picker = document.getElementById('solutionPicker');
  if (!picker) return;

  const state = { sphere: 'business', team: 'small', goal: 'accounting' };
  const titleEl = document.getElementById('pickerTitle');
  const descEl = document.getElementById('pickerDesc');
  const priceEl = document.getElementById('pickerPrice');
  const linkEl = document.getElementById('pickerLink');

  function updateResult() {
    if (state.sphere === 'clinic') {
      titleEl.textContent = '1С:Медицина. Больница + модуль ВРТ (ЭКО)';
      descEl.textContent = 'Единая медицинская карта, расписание врачей, эмбриопротоколы, «Криожурнал», интеграция с ЛИС Helix и отчётность РАРЧ.';
      priceEl.textContent = 'Внедрение под ключ • бесплатная живая демонстрация';
      linkEl.setAttribute('href', 'service-vrt.html');
      linkEl.textContent = 'Перейти к странице ВРТ →';
      return;
    }

    if (state.goal === 'docs') {
      titleEl.textContent = '1С:Распознавание первичных документов + 1С-ЭДО';
      descEl.textContent = 'Автоматическая загрузка УПД, накладных и актов со сканов и фото в 1С без ручного ввода с проверкой сумм, НДС и ИНН.';
      priceEl.textContent = 'Тест: 250 страниц бесплатно • запуск за 30 минут';
      linkEl.setAttribute('href', 'service-ocr.html');
      linkEl.textContent = 'Подробнее о сервисе →';
      return;
    }

    if (state.team === 'large' || state.sphere === 'production') {
      titleEl.textContent = '1С:ERP Управление предприятием / 1С:КА + предпроектный аудит';
      descEl.textContent = 'Консолидация нескольких юрлиц, точный расчёт себестоимости, планирование производства, склада и регламентированная отчётность.';
      priceEl.textContent = 'Бесплатное предпроектное обследование • смета за 3 дня';
      linkEl.setAttribute('href', 'contacts.html#lead-form');
      linkEl.textContent = 'Заказать аудит →';
      return;
    }

    titleEl.textContent = '1С:Бухгалтерия ПРОФ + Сопровождение 1С:ИТС (или 1С:БухОбслуживание)';
    descEl.textContent = 'Надёжный учёт и сдача отчётности в ФНС прямо из 1С с доступом к Приоритетной линии поддержки (94,9% довольных пользователей).';
    priceEl.textContent = 'Бухобслуживание от 1 200 ₽/мес • ИТС от 4 900 ₽/мес';
    linkEl.setAttribute('href', 'contacts.html#lead-form');
    linkEl.textContent = 'Получить расчёт тарифа →';
  }

  picker.querySelectorAll('[data-pick-group]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const group = btn.getAttribute('data-pick-group');
      const val = btn.getAttribute('data-pick-val');
      state[group] = val;

      picker.querySelectorAll(`[data-pick-group="${group}"]`).forEach((b) => {
        b.classList.toggle('is-active', b === btn);
      });
      updateResult();
    });
  });

  updateResult();
}

/* --- 5. FAQ-аккордеон --- */
function initFaqAccordion() {
  document.querySelectorAll('.faq-item__btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      const isOpen = item.classList.contains('is-open');
      item.classList.toggle('is-open', !isOpen);
      btn.setAttribute('aria-expanded', String(!isOpen));
    });
  });
}

/* --- 6. Валидация форм, маска телефона, honeypot и редирект на thanks.html --- */
function initLeadForms() {
  const forms = document.querySelectorAll('.js-lead-form');
  if (!forms.length) return;

  // Мягкая маска телефона +7 (XXX) XXX-XX-XX
  document.querySelectorAll('input[type="tel"]').forEach((input) => {
    input.addEventListener('input', () => {
      let digits = input.value.replace(/\D/g, '');
      if (!digits) {
        input.value = '';
        return;
      }
      if (digits[0] === '8' || digits[0] === '7') {
        digits = '7' + digits.slice(1);
      } else {
        digits = '7' + digits;
      }
      digits = digits.slice(0, 11);

      let formatted = '+7';
      if (digits.length > 1) formatted += ' (' + digits.slice(1, 4);
      if (digits.length >= 4) formatted += ') ' + digits.slice(4, 7);
      if (digits.length >= 7) formatted += '-' + digits.slice(7, 9);
      if (digits.length >= 9) formatted += '-' + digits.slice(9, 11);
      input.value = formatted;
    });
  });

  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  forms.forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      // Проверка honeypot-ловушки для спам-ботов
      const hp = form.querySelector('input[name="website"]');
      if (hp && hp.value.trim() !== '') {
        console.warn('Spam submission blocked by honeypot.');
        return;
      }

      const nameInput = form.querySelector('input[name="name"]');
      const phoneInput = form.querySelector('input[name="phone"]');
      const emailInput = form.querySelector('input[name="email"]');
      const consentInput = form.querySelector('input[name="consent"]');

      let isValid = true;

      const setFieldError = (input, errId, msg) => {
        const errEl = form.querySelector(`[data-error-for="${errId}"]`);
        if (msg) {
          isValid = false;
          if (input) input.classList.add('is-error');
          if (errEl) {
            errEl.textContent = msg;
            errEl.classList.add('is-visible');
          }
        } else {
          if (input) input.classList.remove('is-error');
          if (errEl) {
            errEl.textContent = '';
            errEl.classList.remove('is-visible');
          }
        }
      };

      const nameVal = nameInput ? nameInput.value.trim() : '';
      const phoneDigits = phoneInput ? phoneInput.value.replace(/\D/g, '') : '';
      const emailVal = emailInput ? emailInput.value.trim() : '';

      setFieldError(nameInput, 'name', nameVal.length < 2 ? 'Введите ваше имя (минимум 2 символа).' : '');
      setFieldError(phoneInput, 'phone', phoneDigits.length < 11 ? 'Укажите корректный номер телефона.' : '');
      setFieldError(emailInput, 'email', !emailRe.test(emailVal) ? 'Введите корректный адрес электронной почты.' : '');
      setFieldError(consentInput, 'consent', !consentInput || !consentInput.checked ? 'Необходимо согласие на обработку персональных данных (152-ФЗ).' : '');

      if (!isValid) return;

      // Сохраняем имя и источник заявки для персонализации thanks.html
      try {
        sessionStorage.setItem('intersoft_lead_name', nameVal);
        sessionStorage.setItem('intersoft_lead_source', form.getAttribute('data-form-source') || 'Консультация');
      } catch (err) {
        // Игнорируем ограничения приватного режима
      }

      // Отправка цели в Яндекс.Метрику (Модуль 5) с надёжным переходом на thanks.html
      const goToThanks = () => {
        window.location.href = 'thanks.html';
      };

      const ymId = window.INTERSOFT_YM_ID || 115211390;
      if (typeof window.ym === 'function') {
        let redirected = false;
        const safeRedirect = () => {
          if (redirected) return;
          redirected = true;
          goToThanks();
        };
        try {
          window.ym(ymId, 'reachGoal', 'form_submit', {}, safeRedirect);
        } catch (err) {
          safeRedirect();
        }
        setTimeout(safeRedirect, 300);
      } else {
        goToThanks();
      }
    });
  });
}

/* --- 7. Персонализация страницы thanks.html --- */
function initThanksPage() {
  const greetEl = document.getElementById('thanksName');
  const sourceEl = document.getElementById('thanksSource');
  if (!greetEl) return;

  try {
    const name = sessionStorage.getItem('intersoft_lead_name');
    const source = sessionStorage.getItem('intersoft_lead_source');
    if (name) greetEl.textContent = `, ${name}`;
    if (source && sourceEl) sourceEl.textContent = source;
  } catch (err) {
    // Оставляем нейтральный текст по умолчанию
  }
}
