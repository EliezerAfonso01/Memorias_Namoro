window.Suzana = window.Suzana || {};

window.Suzana.Scroll = (function() {
  var wrapper = document.getElementById('wrapper');
  var sections = document.querySelectorAll('.theme-section, .final-section, .extra-section');
  var sectionChangeCallbacks = [];
  var currentIndex = 0;

  // ---- Dots de progresso ----
  var nav = document.getElementById('progress-nav');
  var dots = [];
  if (nav) {
    for (var d = 0; d < sections.length; d++) {
      var dot = document.createElement('span');
      dot.className = 'progress-dot';
      nav.appendChild(dot);
      dots.push(dot);
    }
  }

  function updateDots(index) {
    var T = window.Suzana.THEMES;
    for (var i = 0; i < dots.length; i++) {
      dots[i].classList.toggle('active', i === index);
      if (i <= index) dots[i].classList.add('visited');
      if (i === index) {
        dots[i].style.setProperty('--dot-color', T[i] ? T[i].colors.accent : '#ffd970');
      }
    }
  }

  // ---- Cor da barra do browser (mobile) ----
  var metaTheme = document.getElementById('meta-theme-color');
  function updateMetaColor(index) {
    if (!metaTheme) return;
    var T = window.Suzana.THEMES;
    metaTheme.setAttribute('content', T[index] ? T[index].colors.meta : '#12122b');
  }

  function getCurrentSectionIndex() {
    var scrollY = wrapper.scrollTop;
    var viewMid = scrollY + wrapper.clientHeight / 2;

    for (var i = 0; i < sections.length; i++) {
      var s = sections[i];
      var top = s.offsetTop;
      var bottom = top + s.offsetHeight;
      if (viewMid >= top && viewMid < bottom) {
        return i;
      }
    }
    return currentIndex;
  }

  function getSectionProgress(sectionEl) {
    var scrollY = wrapper.scrollTop;
    var sectionTop = sectionEl.offsetTop;
    var sectionHeight = sectionEl.offsetHeight;
    var viewHeight = wrapper.clientHeight;

    var revealStart = sectionTop + viewHeight * 0.3;
    var revealEnd = sectionTop + sectionHeight - viewHeight * 0.3;

    if (scrollY <= revealStart) return 0;
    if (scrollY >= revealEnd) return 1;

    return (scrollY - revealStart) / (revealEnd - revealStart);
  }

  function scrollToSection(index, behavior) {
    if (index >= 0 && index < sections.length) {
      var top = sections[index].offsetTop;
      if (typeof wrapper.scrollTo === 'function') {
        wrapper.scrollTo({ top: top, behavior: behavior || 'smooth' });
      } else {
        wrapper.scrollTop = top;
      }
      notifyIndex(index);
    }
  }

  function notifyIndex(index) {
    if (index !== currentIndex) {
      currentIndex = index;
      for (var i = 0; i < sectionChangeCallbacks.length; i++) {
        sectionChangeCallbacks[i](currentIndex);
      }
    }
    updateDots(index);
    updateMetaColor(index);
  }

  function onSectionChange(cb) {
    sectionChangeCallbacks.push(cb);
  }

  wrapper.addEventListener('scroll', function() {
    notifyIndex(getCurrentSectionIndex());
  });

  // estado inicial
  updateDots(0);
  updateMetaColor(0);

  return {
    getCurrentSectionIndex: getCurrentSectionIndex,
    getSectionProgress: getSectionProgress,
    scrollToSection: scrollToSection,
    onSectionChange: onSectionChange,
    getSections: function() { return sections; },
    getWrapper: function() { return wrapper; }
  };
})();
