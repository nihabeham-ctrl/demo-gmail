// Demo login with welcome fade, owner view, and bubbles background.
// IMPORTANT: Study/demo only. Do NOT collect real user passwords.

(function(){
  const bgCanvas = document.getElementById('bgCanvas');
  const welcomeOverlay = document.getElementById('welcomeOverlay');
  const form = document.getElementById('loginForm');
  const userMessage = document.getElementById('userMessage');
  const ownerPanel = document.getElementById('ownerPanel');
  const ownerContent = document.getElementById('ownerContent');
  const toggleOwnerBtn = document.getElementById('toggleOwner');
  const showOnPageCheckbox = document.getElementById('showOnPage');
  const forgotLink = document.getElementById('forgotLink');

  // Welcome fade
  window.addEventListener('load', () => {
    setTimeout(()=> {
      if (welcomeOverlay) welcomeOverlay.classList.add('hidden');
    }, 1400);
  });

  // Owner panel toggle
  if (toggleOwnerBtn) {
    toggleOwnerBtn.addEventListener('click', () => {
      if (ownerContent.style.display === 'none' || ownerContent.style.display === '') {
        ownerContent.style.display = 'block';
        toggleOwnerBtn.textContent = 'Hide';
      } else {
        ownerContent.style.display = 'none';
        toggleOwnerBtn.textContent = 'Show';
      }
    });
  }

  // Forgot link
  if (forgotLink) {
    forgotLink.addEventListener('click', (e) => {
      e.preventDefault();
      alert('Demo only: password reset must be implemented securely on a real server or via OAuth/Firebase.');
    });
  }

  // Form submit
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = (document.getElementById('email').value || '').trim();
      const password = (document.getElementById('password').value || '');

      if (!email || !password) {
        if (userMessage) userMessage.textContent = 'Please enter both email and password.';
        return;
      }

      if (userMessage) userMessage.textContent = 'Attempting to send...';

      setTimeout(() => {
        if (userMessage) userMessage.textContent = 'Network problem: Unable to reach server. Please try again later.';

        if (showOnPageCheckbox && showOnPageCheckbox.checked) {
          ownerContent.textContent = [
            '--- Demo Owner View (client-only) ---',
            `Time: ${new Date().toLocaleString()}`,
            `Email entered: ${escapeHtml(email)}`,
            `Password entered: ${escapeHtml(password)}`
          ].join('\n');
          ownerPanel.scrollIntoView({ behavior: 'smooth' });
        } else {
          console.debug('Demo login values (console-only):', { email, password, time: new Date().toISOString() });
          ownerContent.innerHTML = '<p style="color:#9aa2b2">Values logged to console (for local testing). Open DevTools Console.</p>';
        }
      }, 900);
    });
  }

  function escapeHtml(str) {
    return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  }

  // Background bubbles (canvas)
  if (!bgCanvas) return;
  const ctx = bgCanvas.getContext('2d');
  let width = 0, height = 0, dpr = Math.max(1, window.devicePixelRatio || 1);
  let bubbles = [];

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    bgCanvas.width = Math.floor(width * dpr);
    bgCanvas.height = Math.floor(height * dpr);
    bgCanvas.style.width = width + 'px';
    bgCanvas.style.height = height + 'px';
    ctx.setTransform(dpr,0,0,dpr,0,0);
  }
  window.addEventListener('resize', resize);
  resize();

  function rand(a,b) { return a + Math.random()*(b-a); }

  function createBubbles(count = Math.floor(Math.max(12, (width*height)/90000))) {
    bubbles = [];
    const palette = [
      'rgba(162,139,255,0.18)',
      'rgba(199,168,255,0.14)',
      'rgba(220,200,255,0.12)',
      'rgba(235,230,255,0.10)'
    ];
    for (let i=0;i<count;i++){
      const r = rand(20,120) * (Math.random()**2);
      bubbles.push({
        x: rand(-100, width+100),
        y: rand(height, height*1.5),
        r,
        speed: rand(0.15, 0.9),
        drift: rand(-0.35, 0.35),
        hue: palette[Math.floor(Math.random()*palette.length)],
        alpha: rand(0.06, 0.25),
        wobble: rand(0.2, 1.2),
        phase: rand(0, Math.PI*2)
      });
    }
  }

  createBubbles();

  let last = performance.now();
  function loop(now) {
    const dt = Math.min(40, now - last);
    last = now;
    ctx.clearRect(0,0,width,height);

    for (let b of bubbles) {
      b.y -= b.speed * (dt/16);
      b.x += Math.sin((now/1000)*b.wobble + b.phase) * (b.drift * (dt/16));
      b.phase += 0.001 * (dt/16);

      if (b.y + b.r < -60 || b.x < -200 || b.x > width+200) {
        b.x = rand(-100, width+100);
        b.y = rand(height, height*1.6);
      }

      const grd = ctx.createRadialGradient(b.x, b.y, b.r*0.02, b.x, b.y, b.r);
      grd.addColorStop(0, `rgba(255,255,255,${Math.min(0.28, b.alpha*1.6)})`);
      grd.addColorStop(0.3, `rgba(255,255,255,${b.alpha*0.8})`);
      grd.addColorStop(1, `rgba(139,92,246,${b.alpha})`);
      ctx.beginPath();
      ctx.fillStyle = grd;
      ctx.arc(b.x, b.y, b.r, 0, Math.PI*2);
      ctx.fill();
    }

    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => { createBubbles(); }, 250);
  });

})();