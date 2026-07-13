window.Suzana = window.Suzana || {};

window.Suzana.Scroll = (function() {
  var wrapper = document.getElementById('wrapper');
  var sections = document.querySelectorAll('.theme-section, .final-section');
  var sectionChangeCallbacks = [];
  var currentIndex = 0;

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
      wrapper.scrollTo({
        top: sections[index].offsetTop,
        behavior: behavior || 'smooth'
      });
    }
  }

  function onSectionChange(cb) {
    sectionChangeCallbacks.push(cb);
  }

  wrapper.addEventListener('scroll', function() {
    var newIndex = getCurrentSectionIndex();
    if (newIndex !== currentIndex) {
      currentIndex = newIndex;
      for (var i = 0; i < sectionChangeCallbacks.length; i++) {
        sectionChangeCallbacks[i](currentIndex);
      }
    }
  });

  return {
    getCurrentSectionIndex: getCurrentSectionIndex,
    getSectionProgress: getSectionProgress,
    scrollToSection: scrollToSection,
    onSectionChange: onSectionChange,
    getSections: function() { return sections; },
    getWrapper: function() { return wrapper; }
  };
})();
