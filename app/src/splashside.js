(function (root) {
  const BZ = root.BZ;
  const t = BZ.t, n = BZ.n, ic = BZ.icon;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  BZ.addStrings({
    ss_news: 'What’s new', ss_side: 'Discover', ss_ver: 'Version {v}', ss_soon: 'Coming soon', ss_rumor: 'Rumor', ss_tip: 'Tip', ss_every: 'Every 4 hours',
    ss_demon: 'A sixth world of fire and shadow is being forged. Darker bees, fiercer bosses and a brand new essence.',
    ss_pirate: 'Sailors whisper about a ship with black sails that drifts out of the fog on the world map. Nobody knows when it comes back.',
    ss_boss_t: 'Boss fights', ss_boss: 'A new boss arrives every 4 hours. Fight it in a fresh hive and climb the ranking for legendary and mystic eggs.'
  }, {
    ss_news: 'Nouveautés', ss_side: 'À découvrir', ss_ver: 'Version {v}', ss_soon: 'Bientôt', ss_rumor: 'Rumeur', ss_tip: 'Astuce', ss_every: 'Toutes les 4 heures',
    ss_demon: 'Un sixième monde de feu et d’ombre se forge. Des abeilles plus sombres, des boss plus féroces et une toute nouvelle essence.',
    ss_pirate: 'Les marins murmurent qu’un navire aux voiles noires surgit de la brume sur la carte du monde. Personne ne sait quand il revient.',
    ss_boss_t: 'Combats de boss', ss_boss: 'Un nouveau boss arrive toutes les 4 heures. Affrontez-le dans une ruche neuve et grimpez au classement pour des œufs légendaires et mystiques.'
  });

  const TIP_ICON = ['ticket', 'swarm', 'hive', 'palette', 'crown'];
  const demonArt = '<svg viewBox="-110 -110 220 200" width="150" height="136" aria-hidden="true"><circle r="96" fill="#FF3B1F" opacity="0.14"/><path d="M-80,40 Q-90,-20 -40,-40 Q0,-60 40,-40 Q90,-20 80,40 Q0,70 -80,40 Z" fill="#4A0E10"/><path d="M-60,30 L-52,-30 L-78,-92 L-30,-50 L-16,-60 L16,-60 L30,-50 L78,-92 L52,-30 L60,30 Z" fill="#1E0608" stroke="#FF6A1F" stroke-opacity="0.5" stroke-width="3"/><g class="ss-eyes"><path d="M-38,-22 L-10,-14 L-15,-4 L-35,-12 Z" fill="#FFD23F"/><path d="M38,-22 L10,-14 L15,-4 L35,-12 Z" fill="#FFD23F"/></g><path d="M-30,10 L-21,20 L-12,11 L-3,21 L6,11 L15,20 L24,10" stroke="#FF6A1F" stroke-width="4" fill="none"/></svg>';

  function newsSlides() {
    const out = [];
    (BZ.CHANGELOG || []).slice(0, 2).forEach(v => v.items.forEach(it => {
      if (out.length < 5) out.push({ kind: 'news', art: '<span class="ss-ic">' + ic(it.icon || 'sparkle') + '</span>', tag: t('ss_ver', { v: v.v }), text: n(it) });
    }));
    return out;
  }
  function sideSlides() {
    const tips = [1, 2, 3, 4, 5].map(i => ({ kind: 'tip', art: '<span class="ss-ic tip">' + ic(TIP_ICON[i - 1]) + '</span>', tag: t('ss_tip'), text: t('tip_' + i) }));
    const list = [];
    list.push({ kind: 'soon', art: demonArt, tag: t('ss_soon'), title: t('wm_demon'), text: t('ss_demon') });
    list.push(tips[0]);
    if (BZ.Pirate) list.push({ kind: 'rumor', art: BZ.Pirate.shipSvg(170), tag: t('ss_rumor'), title: t('pi_name'), text: t('ss_pirate') });
    list.push(tips[1]);
    if (BZ.Event) { const b = BZ.Event.boss(); list.push({ kind: 'boss', art: BZ.Event.bossSvg(b, 110), tag: t('ss_every'), title: t('ss_boss_t'), text: t('ss_boss') }); }
    list.push(tips[2], tips[3], tips[4]);
    return list;
  }

  function panel(side, head, slides, delay) {
    const el = document.createElement('div');
    el.className = 'ss-panel ' + side;
    el.innerHTML = '<div class="ss-head">' + ic(side === 'left' ? 'sparkle' : 'star') + '<b>' + esc(head) + '</b></div><div class="ss-track">' + slides.map((s, i) => '<div class="ss-slide ' + s.kind + (i === 0 ? ' on' : '') + '"><div class="ss-art">' + s.art + '</div><span class="ss-tag">' + esc(s.tag) + '</span>' + (s.title ? '<h4>' + esc(s.title) + '</h4>' : '') + '<p>' + esc(s.text) + '</p></div>').join('') + '</div><div class="ss-dots">' + slides.map((s, i) => '<button data-i="' + i + '" class="' + (i === 0 ? 'on' : '') + '" aria-label="' + (i + 1) + '"></button>').join('') + '</div>';
    let k = 0, paused = false;
    const go = i => {
      const sl = el.querySelectorAll('.ss-slide'), dt = el.querySelectorAll('.ss-dots button');
      sl[k].classList.remove('on'); dt[k].classList.remove('on');
      k = (i + sl.length) % sl.length;
      sl[k].classList.add('on'); dt[k].classList.add('on');
    };
    el.addEventListener('mouseenter', () => { paused = true; });
    el.addEventListener('mouseleave', () => { paused = false; });
    el.querySelectorAll('.ss-dots button').forEach(b => { b.onclick = e => { e.stopPropagation(); go(+b.dataset.i); }; });
    setTimeout(() => {
      const timer = setInterval(() => {
        if (!document.body.contains(el)) { clearInterval(timer); return; }
        if (!paused && !document.hidden) go(k + 1);
      }, 7000);
    }, delay);
    return el;
  }

  BZ.SplashSide = {
    init() {
      const sp = document.getElementById('splash');
      if (!sp || sp.querySelector('.ss-panel')) return;
      const news = newsSlides(), side = sideSlides();
      if (news.length) sp.appendChild(panel('left', t('ss_news'), news, 0));
      sp.appendChild(panel('right', t('ss_side'), side, 3500));
      sp.classList.add('has-side');
    }
  };
})(window);
