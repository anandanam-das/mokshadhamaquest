(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let switching = false;

  // Bind only screen changes. Game input and media controls stay synchronous.
  window.bindPlanetNavigation = (node, action, panel = document.getElementById('taskContentPanel')) => {
    node.addEventListener('click', async event => {
      if (switching) return;
      switching = true;
      const update = () => {
        if (!node.isConnected || node.disabled) return;
        node.classList.remove('is-pressed');
        action(event);
        if (!panel?.isConnected) return;
        // The transition already animates the incoming panel.
        panel.classList.remove('task-content-panel-enter');
        const top = panel.getBoundingClientRect().top;
        if (top < 0 || top > innerHeight * 0.45) {
          panel.scrollIntoView({block: 'start', behavior: 'instant'});
        }
        if (event.detail === 0 && !node.isConnected) {
          panel.tabIndex = -1;
          panel.focus({preventScroll: true});
        }
      };
      try {
        if (!event.isTrusted || reduced.matches) return update();
        node.classList.add('is-pressed');
        await new Promise(resolve => setTimeout(resolve, 80));
        if (!node.isConnected) return;
        if (document.startViewTransition) {
          await document.startViewTransition(update).updateCallbackDone;
        } else {
          update();
          (panel || document.querySelector('main'))?.animate?.(
            [{opacity: .55}, {opacity: 1}], {duration: 170, easing: 'ease-out'}
          );
        }
      } finally {
        node.classList.remove('is-pressed');
        switching = false;
      }
    });
  };
})();
