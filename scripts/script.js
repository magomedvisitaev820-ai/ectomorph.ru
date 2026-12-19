const header = document.querySelector(".header");

window.addEventListener("scroll", () => {
  header.classList.toggle("is-scrolled", window.scrollY > 0);
});


/* ==========================================================================
   Footer: запускает анимацию появления, когда футер виден на экране.
   Если JS не работает, всё просто видно сразу (footer--armed не добавится).
   ========================================================================== */

(function () {
  'use strict';

  var footer = document.querySelector('.footer');
  if (!footer) return;

  /* Нет IntersectionObserver: показываем всё сразу, без анимации */
  if (!('IntersectionObserver' in window)) return;

  /* Прячем элементы до появления */
  footer.classList.add('footer--armed');

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      footer.classList.add('footer--visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.35 });

  observer.observe(footer);
})();

/* ==========================================================================
   Появление блоков при прокрутке.
   Находит элементы из списка TARGETS, прячет их и показывает по очереди,
   когда они попадают на экран. Hero анимируется отдельно, чистым CSS.
   Если анимации отключены в системе или JS не поддерживается, всё видно сразу.
   ========================================================================== */

(function () {
  'use strict';

  if (!('IntersectionObserver' in window)) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  /* Что анимировать: [селектор, вариант]
     '' (пусто)  подъём и проявление
     'title'     крупный заголовок: косая «кисть» слева направо
     'zoom'      подъём с лёгким увеличением
     'fade'      просто проявление
     Чтобы добавить блок, допишите строку. Или поставьте элементу
     атрибут data-reveal (и при желании data-reveal="title") прямо в HTML. */
  var TARGETS = [
    ['.marquee', 'fade'],
    ['.catalog__title', 'title'],
    ['.catalog__text', ''],
    ['.catalog__filters', ''],
    ['.catalog__item', ''],
    ['.why__title', 'title'],
    ['.why__item', ''],
    ['.how__title', 'title'],
    ['.step', '']
  ];

  var STAGGER = 0.08;     /* пауза между соседними элементами, секунды */
  var STAGGER_MAX = 0.4;  /* но не больше этого */

  TARGETS.forEach(function (target) {
    document.querySelectorAll(target[0]).forEach(function (el) {
      if (!el.hasAttribute('data-reveal')) el.setAttribute('data-reveal', target[1]);
    });
  });

  var items = document.querySelectorAll('[data-reveal]');
  if (!items.length) return;

  document.documentElement.classList.add('reveal-ready');

  var observer = new IntersectionObserver(function (entries) {
    /* Элементы, появившиеся одновременно, показываем по очереди: сверху вниз, слева направо */
    var visible = entries.filter(function (entry) { return entry.isIntersecting; });

    visible.sort(function (a, b) {
      var ra = a.boundingClientRect;
      var rb = b.boundingClientRect;
      return Math.abs(ra.top - rb.top) > 8 ? ra.top - rb.top : ra.left - rb.left;
    });

    visible.forEach(function (entry, index) {
      var delay = Math.min(index * STAGGER, STAGGER_MAX);
      entry.target.style.setProperty('--reveal-delay', delay + 's');
      entry.target.classList.add('is-revealed');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

  items.forEach(function (el) { observer.observe(el); });
})();