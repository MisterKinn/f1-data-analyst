// Evaluate in a local site tab. Each scenario runs in a disposable same-origin frame.
(async () => {
  if (location.hostname !== '127.0.0.1') throw Error('Use local preview');
  const results = [];
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  for (const path of ['/', '/simulation']) {
    const frame = document.createElement('iframe');
    frame.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:10000';
    try {
      await new Promise(resolve => {
        frame.onload = resolve;
        frame.src = path;
        document.body.append(frame);
      });
      const w = frame.contentWindow, d = frame.contentDocument;
      const q = selector => d.querySelector(selector);
      const check = (condition, message) => {
        if (!condition) throw Error(path + ' ' + message);
      };
      const visibility = hidden => {
        Object.defineProperty(d, 'hidden', {configurable: true, value: hidden});
        d.dispatchEvent(new w.Event('visibilitychange'));
      };
      const seek = q('.kb-replay-seek'), play = q('[data-kb-play]');
      const auto = q('.kb-auto'), end = q('input[type=range][data-evo=end]');
      const stop = play.nextElementSibling;
      const move = value => {
        seek.value = value;
        seek.dispatchEvent(new w.Event('input', {bubbles:true}));
      };
      const paused = () => !play.textContent.includes('❚');
      const running = () => auto.getAttribute('aria-pressed') === 'true';
      visibility(false);
      seek.scrollIntoView();
      move(420);
      await wait(1550);
      check(paused() && seek.value === '420', 'autoplay overrode seek');
      play.click();
      auto.click();
      await wait(320);
      check(!paused() && running() && +end.value > +end.min, 'start');
      visibility(true);
      const position = seek.value, time = end.value;
      await wait(320);
      visibility(false);
      check(paused() && !running() && seek.value === position && end.value === time, 'background pause');
      play.click();
      auto.click();
      check(!paused() && running() && end.value === time, 'resume');
      auto.click();
      play.click();
      for (let i = 0; i < 100; i++) {
        move(i * 10);
        play.click();
        play.click();
      }
      check(paused() && seek.value === '990' && d.querySelectorAll('.kb-car').length === 1, 'repeat');
      if (path === '/simulation') {
        const setTime = value => {
          end.value = value;
          end.dispatchEvent(new w.Event('input', {bubbles:true}));
        };
        let latest;
        d.addEventListener('kb-results', () => {
          setTime(44);
          w.queueMicrotask(() => { latest = end.value; });
        }, {once:true});
        setTime(12);
        for (let i = 0; i < 60 && latest === undefined; i++) await wait(50);
        check(latest === '44', 'earlier calculation overwrote newer session time');
        q('#kb-tab-telemetry').click();
        await wait(300);
        const trace = q('[data-ls=trace] svg.ls-trace'), rect = trace.getBoundingClientRect();
        check(rect.width > 0, 'telemetry hidden');
        const pointer = (type, x) => new w.PointerEvent(type, {bubbles:true, clientX:rect.x + rect.width*x});
        trace.dispatchEvent(pointer('pointerdown', .45));
        const dragged = seek.value;
        check(dragged !== '990', 'trace seek');
        w.dispatchEvent(pointer('pointercancel', .45));
        w.dispatchEvent(pointer('pointermove', .7));
        check(seek.value === dragged, 'cancelled drag still active');
      }
      stop.click();
      check(seek.value === '0' && !q('.kb-car') && !q('.kb-cursor'), 'reset');
      play.click();
      auto.click();
      d.dispatchEvent(new w.Event('kb-sim-teardown'));
      check(paused() && !running() && !q('.kb-car'), 'teardown');
      results.push(path + ' PASS');
    } finally {
      frame.remove();
    }
  }
  return results;
})()
