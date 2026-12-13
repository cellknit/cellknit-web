/* Cellknit Inc. — www.cellknit.com
   Small, dependency-free behaviours:
   1. mobile navigation
   2. current-section highlight in the navigation
   3. scroll-linked details: the thread under the header, hero depth
   4. hero motes
   5. the moving awards band
   6. scroll reveals and counting numbers
   7. evidence bars drawing in once
   8. the "Pull the mesh" schematic
   Everything decorative is skipped when the visitor asks for reduced motion,
   and the page reads completely without this file.
*/
(function () {
  'use strict';

  var root = document.documentElement;
  root.classList.add('js');
  window.__ckReady = true;

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasObserver = 'IntersectionObserver' in window;
  var toArray = function (list) { return Array.prototype.slice.call(list); };

  /* ---------- 1. Mobile navigation ---------- */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');

  function setNav(open) {
    if (!toggle || !nav) return;
    toggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
  }

  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      setNav(toggle.getAttribute('aria-expanded') !== 'true');
    });
    nav.addEventListener('click', function (event) {
      if (event.target.closest('a')) setNav(false);
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setNav(false);
        toggle.focus();
      }
    });
  }

  /* ---------- 2. Current section in the navigation ---------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.site-nav a[href^="#"]'));
  var linkFor = {};
  navLinks.forEach(function (link) {
    linkFor[link.getAttribute('href').slice(1)] = link;
  });

  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (link) {
          link.classList.remove('is-active');
          link.removeAttribute('aria-current');
        });
        var link = linkFor[entry.target.id];
        if (link) {
          link.classList.add('is-active');
          link.setAttribute('aria-current', 'true');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });

    document.querySelectorAll('main section[id]').forEach(function (section) {
      spy.observe(section);
    });
  }

  /* ---------- 3. Scroll-linked details ----------
     One passive listener, one frame at a time. The custom properties are set on the
     header and the hero themselves, so only those two subtrees are restyled. */
  var header = document.querySelector('.site-header');
  var hero = document.querySelector('.hero');
  var scrollQueued = false;

  var onScroll = function () {
    scrollQueued = false;
    var y = window.pageYOffset || root.scrollTop || 0;
    var range = root.scrollHeight - window.innerHeight;
    if (header) {
      header.style.setProperty('--progress', range > 0 ? Math.min(1, y / range).toFixed(4) : '0');
      header.classList.toggle('is-scrolled', y > 8);
    }
    if (hero && !reduceMotion && y <= hero.offsetHeight + 200) {
      hero.style.setProperty('--sy', String(Math.round(y)));
    }
  };

  var queueScroll = function () {
    if (scrollQueued) return;
    scrollQueued = true;
    window.requestAnimationFrame(onScroll);
  };

  window.addEventListener('scroll', queueScroll, { passive: true });
  window.addEventListener('resize', queueScroll);
  window.addEventListener('load', queueScroll);
  onScroll();

  /* ---------- 4. Hero motes ----------
     A few soft, out-of-focus "cells" adrift around the thread. Decorative only.
     Each row: left %, top %, size px, peak opacity, seconds per pass, drift x px, drift y px,
     start offset in seconds, blue tint. */
  var MOTES = [
    [58, 20, 6, 0.55, 19, 26, -38, 0, 0],
    [67, 66, 8, 0.5, 23, -30, -46, -6, 0],
    [47, 42, 5, 0.4, 17, 24, -28, -3, 1],
    [80, 80, 10, 0.4, 27, -40, -54, -11, 0],
    [89, 36, 6, 0.45, 21, -26, 32, -8, 1],
    [54, 84, 7, 0.45, 25, 34, -48, -14, 0],
    [72, 12, 5, 0.4, 18, -22, 30, -5, 1],
    [95, 60, 8, 0.35, 29, -38, -32, -17, 0],
    [40, 70, 5, 0.32, 22, 26, -32, -9, 1],
    [63, 48, 4, 0.55, 16, 18, -24, -2, 0],
    [85, 92, 6, 0.38, 24, -28, -44, -12, 1],
    [33, 28, 4, 0.24, 26, 20, -26, -15, 1],
    [76, 52, 5, 0.45, 20, -20, -34, -7, 0],
    [45, 10, 4, 0.28, 28, 16, 28, -19, 1],
    [61, 72, 26, 0.12, 31, -34, -40, -4, 0],
    [86, 22, 34, 0.1, 37, -44, 36, -21, 1]
  ];

  if (hero && !reduceMotion) {
    var motes = document.createElement('div');
    motes.className = 'hero__motes';
    motes.setAttribute('aria-hidden', 'true');
    MOTES.forEach(function (m) {
      var dot = document.createElement('i');
      if (m[8]) dot.className = 'is-blue';
      dot.style.cssText = '--x:' + m[0] + '%;--y:' + m[1] + '%;--s:' + m[2] + 'px;--o:' + m[3] +
        ';--t:' + m[4] + 's;--dx:' + m[5] + 'px;--dy:' + m[6] + 'px;--delay:' + m[7] + 's';
      motes.appendChild(dot);
    });
    hero.insertBefore(motes, hero.querySelector('.hero__inner'));
  }

  /* Looping motion rests while its section is off screen */
  var presence = null;
  if (hasObserver) {
    presence = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        entry.target.classList.toggle('is-away', !entry.isIntersecting);
      });
    }, { rootMargin: '120px 0px' });
    toArray(document.querySelectorAll('[data-live]')).forEach(function (el) { presence.observe(el); });
  }

  /* ---------- 5. The moving awards band ----------
     Built from the list in the page, which stays as the accessible version
     (the band is aria-hidden) and returns with "View as list". */
  var awardsList = document.querySelector('.awards');
  var flow = document.getElementById('awards-flow');

  if (awardsList && flow && !reduceMotion) {
    var awardItems = toArray(awardsList.children);
    var perRow = Math.ceil(awardItems.length / 2);
    var tracks = [awardItems.slice(0, perRow), awardItems.slice(perRow)].map(function (rowItems) {
      var row = document.createElement('div');
      var track = document.createElement('div');
      var set = document.createElement('div');
      row.className = 'awards-flow__row';
      track.className = 'awards-flow__track';
      set.className = 'awards-flow__set';
      rowItems.forEach(function (item) {
        var tile = document.createElement('div');
        tile.className = 'award-tile';
        tile.innerHTML = item.innerHTML;
        set.appendChild(tile);
      });
      track.appendChild(set);
      row.appendChild(track);
      flow.appendChild(row);
      return { track: track, set: set };
    });

    // Enough copies of each row to fill the window, moved by exactly one copy per loop
    var flowWidth = 0;
    var layoutFlow = function () {
      var width = flow.clientWidth;
      if (!width || width === flowWidth) return;
      flowWidth = width;
      tracks.forEach(function (t, rowIndex) {
        while (t.track.children.length > 1) t.track.removeChild(t.track.lastChild);
        var setWidth = t.set.getBoundingClientRect().width;
        if (!setWidth) return;
        var copies = Math.ceil(width / setWidth) + 1;
        for (var i = 1; i < copies; i++) t.track.appendChild(t.set.cloneNode(true));
        // Pixels per second; the two rows differ a little so they never look locked together
        var speed = rowIndex % 2 ? 46 : 56;
        t.track.style.setProperty('--shift', (-setWidth).toFixed(2) + 'px');
        t.track.style.setProperty('--dur', (setWidth / speed).toFixed(1) + 's');
      });
    };

    flow.setAttribute('aria-hidden', 'true');
    flow.setAttribute('data-reveal', 'fade');
    flow.hidden = false;
    awardsList.classList.add('is-flow');
    layoutFlow();

    var flowTimer = null;
    window.addEventListener('resize', function () {
      window.clearTimeout(flowTimer);
      flowTimer = window.setTimeout(layoutFlow, 180);
    });

    if (presence) presence.observe(flow);

    // Controls: pause the band, or read the awards as a plain list
    var awardsAside = document.querySelector('#awards .split__aside');
    if (awardsAside) {
      var controls = document.createElement('p');
      var pauseButton = document.createElement('button');
      var viewButton = document.createElement('button');
      controls.className = 'awards-controls';
      pauseButton.type = viewButton.type = 'button';
      pauseButton.className = viewButton.className = 'link-btn';
      pauseButton.textContent = 'Pause';
      viewButton.textContent = 'View as list';
      controls.appendChild(pauseButton);
      controls.appendChild(viewButton);
      awardsAside.appendChild(controls);

      pauseButton.addEventListener('click', function () {
        var paused = flow.classList.toggle('is-paused');
        pauseButton.textContent = paused ? 'Play' : 'Pause';
      });

      viewButton.addEventListener('click', function () {
        var asList = !flow.hidden;
        flow.hidden = asList;
        awardsList.classList.toggle('is-flow', !asList);
        pauseButton.hidden = asList;
        viewButton.textContent = asList ? 'View as moving band' : 'View as list';
        if (!asList) { flowWidth = 0; layoutFlow(); }
      });
    }
  }

  /* ---------- 6. Scroll reveals and counting numbers ----------
     The hidden state lives in the stylesheet (.js [data-reveal]...). Blocks that enter
     together arrive one after another; a block that is already above the window when
     first seen is shown at once, without animation. */
  var easeOutCubic = function (p) { return 1 - Math.pow(1 - p, 3); };

  var count = function (node, delay) {
    var target = Number(node.getAttribute('data-count'));
    var from = Number(node.getAttribute('data-from') || 0);
    if (!isFinite(target)) return;
    var finalText = node.textContent;
    var duration = 1500;
    var start = null;
    node.textContent = String(from);
    var step = function (now) {
      if (start === null) start = now;
      var p = Math.min(1, (now - start) / duration);
      node.textContent = p < 1 ? String(Math.round(from + (target - from) * easeOutCubic(p))) : finalText;
      if (p < 1) window.requestAnimationFrame(step);
    };
    window.setTimeout(function () { window.requestAnimationFrame(step); }, delay + 200);
  };

  if (!reduceMotion && hasObserver && !root.classList.contains('reveal-off')) {
    var settle = function (el) {
      el.classList.add('is-done');
      el.style.removeProperty('--d');
    };

    var show = function (el, delay) {
      if (delay) el.style.setProperty('--d', delay + 'ms');
      el.classList.add('is-in');
      toArray(el.querySelectorAll('[data-count]')).forEach(function (node) { count(node, delay); });
      window.setTimeout(function () { settle(el); }, delay + 2000);
    };

    // The strip behind the sticky header does not count as "in view"
    var headerHeight = header ? header.offsetHeight : 0;
    var firstPass = true;
    var revealer = new IntersectionObserver(function (entries) {
      // On first load at the top of the page, let the hero finish its entrance first
      var base = firstPass && (window.pageYOffset || 0) < 40 ? 650 : 0;
      firstPass = false;
      var arriving = [];
      entries.forEach(function (entry) {
        var el = entry.target;
        // A block that ends at the header has been scrolled past. Checked first, because
        // touching edges count as "intersecting"; the allowance covers the 26px by which
        // a waiting block is shifted down.
        if (entry.boundingClientRect.bottom <= headerHeight + 32) {
          revealer.unobserve(el);
          el.classList.add('is-in', 'is-done');
        } else if (entry.isIntersecting) {
          arriving.push(el);
        }
      });
      arriving.sort(function (a, b) {
        return a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
      });
      arriving.forEach(function (el, index) {
        revealer.unobserve(el);
        show(el, base + Math.min(index, 8) * 90);
      });
    }, { rootMargin: '-' + headerHeight + 'px 0px -8% 0px' });

    toArray(document.querySelectorAll('[data-reveal], [data-reveal-kids] > *')).forEach(function (el) {
      revealer.observe(el);
    });
  } else {
    // No animation: make sure nothing stays hidden
    root.classList.add('reveal-off');
  }

  /* ---------- 7. Evidence bars ---------- */
  var metrics = document.getElementById('metrics');
  if (metrics) {
    if ('IntersectionObserver' in window && !reduceMotion) {
      var barsSeen = new IntersectionObserver(function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            metrics.classList.add('is-in');
            observer.disconnect();
          }
        });
      }, { threshold: 0.3 });
      barsSeen.observe(metrics);
    } else {
      metrics.classList.add('is-in');
    }
  }

  /* ---------- 8. "Pull the mesh" schematic ----------
     Two meshes are built from the same lattice of fiber crossings.
     Ordinary mesh: fibers pivot and slide at each crossing, so under tension
     the lattice shears, the pores close and the mesh necks.
     Threadrix: crossings are fused, so the lattice barely changes.
     This is a qualitative schematic, not a simulation of measured data. */
  var SVG_NS = 'http://www.w3.org/2000/svg';
  var VIEW = { w: 400, h: 250, cx: 200, cy: 125 };
  var LATTICE = { L: 46, U: 5, V: 3 };
  var CELL_PORES = [[-3, -2], [1, -2], [-2, -1], [2, -1], [-1, 0], [3, 0], [-4, 1], [0, 1], [4, 1], [-1, 2], [3, 2]];

  function svgEl(name, attrs) {
    var node = document.createElementNS(SVG_NS, name);
    for (var key in attrs) {
      if (Object.prototype.hasOwnProperty.call(attrs, key)) node.setAttribute(key, attrs[key]);
    }
    return node;
  }

  // Deterministic pseudo-random value in [-1, 1] for a fiber index
  function jitter(n) {
    var x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return (x - Math.floor(x)) * 2 - 1;
  }

  function mix(a, b, t) {
    return Math.round(a + (b - a) * t);
  }

  function mixColor(from, to, t) {
    return 'rgb(' + mix(from[0], to[0], t) + ',' + mix(from[1], to[1], t) + ',' + mix(from[2], to[2], t) + ')';
  }

  function Mesh(panel) {
    this.kind = panel.getAttribute('data-mesh');
    this.fused = this.kind === 'threadrix';
    this.stateEl = panel.querySelector('[data-state]');
    this.stateText = '';
    var svg = panel.querySelector('svg');
    var clipId = 'mesh-clip-' + this.kind;

    var defs = svgEl('defs', {});
    var clip = svgEl('clipPath', { id: clipId });
    clip.appendChild(svgEl('rect', { x: 30, y: 12, width: 340, height: 226, rx: 10 }));
    defs.appendChild(clip);
    svg.appendChild(defs);
    svg.appendChild(svgEl('rect', { x: 30, y: 12, width: 340, height: 226, rx: 10, fill: '#0E0F2C', stroke: 'rgba(255,255,255,0.14)' }));

    this.layer = svgEl('g', { 'clip-path': 'url(#' + clipId + ')' });
    svg.appendChild(this.layer);

    // Fibers: family A keeps (v - u) constant, family B keeps (u + v) constant
    this.fibers = [];
    var U = LATTICE.U, V = LATTICE.V, c, d, u, v, points;
    var stroke = this.fused ? '#FF6FAE' : '#A7ADD3';
    for (c = -(U + V); c <= U + V; c += 2) {
      points = [];
      for (u = -U; u <= U; u++) { v = u + c; if (Math.abs(v) <= V) points.push([u, v]); }
      if (points.length > 1) this.addFiber(points, 'A', c, stroke);
    }
    for (d = -(U + V); d <= U + V; d += 2) {
      points = [];
      for (u = -U; u <= U; u++) { v = d - u; if (Math.abs(v) <= V) points.push([u, v]); }
      if (points.length > 1) this.addFiber(points, 'B', d, stroke);
    }

    // Fused crossings are drawn as nodes on the Threadrix mesh only,
    // and only where a fiber of each family really passes
    this.nodes = [];
    if (this.fused) {
      var onFiber = {};
      this.fibers.forEach(function (fiber) {
        fiber.points.forEach(function (point) {
          var key = point[0] + ',' + point[1];
          onFiber[key] = (onFiber[key] || 0) + 1;
        });
      });
      for (u = -U; u <= U; u++) {
        for (v = -V; v <= V; v++) {
          if ((u + v) % 2 !== 0 || onFiber[u + ',' + v] !== 2) continue;
          var node = svgEl('circle', { r: 3, fill: '#FFFFFF' });
          this.layer.appendChild(node);
          this.nodes.push({ u: u, v: v, el: node });
        }
      }
    }

    // Cells sit in the pores
    this.cells = CELL_PORES.map(function (pore) {
      var body = svgEl('ellipse', { 'stroke-width': 1.5 });
      var nucleus = svgEl('ellipse', {});
      this.layer.appendChild(body);
      this.layer.appendChild(nucleus);
      return { u: pore[0], v: pore[1], body: body, nucleus: nucleus };
    }, this);

    // Tension arrows outside the window
    this.arrows = [-1, 1].map(function (dir) {
      var g = svgEl('g', { fill: '#FFFFFF', stroke: '#FFFFFF', 'stroke-width': 2, 'stroke-linecap': 'round' });
      var shaft = svgEl('line', { y1: VIEW.cy, y2: VIEW.cy });
      var head = svgEl('polygon', { stroke: 'none' });
      g.appendChild(shaft);
      g.appendChild(head);
      svg.appendChild(g);
      return { dir: dir, g: g, shaft: shaft, head: head };
    });

    this.set(0);
  }

  Mesh.prototype.addFiber = function (points, family, index, stroke) {
    var path = svgEl('polyline', {
      fill: 'none', stroke: stroke, 'stroke-width': this.fused ? 2.4 : 2.2,
      'stroke-linecap': 'round', 'stroke-linejoin': 'round'
    });
    this.layer.appendChild(path);
    this.fibers.push({ points: points, family: family, slip: jitter(index * (family === 'A' ? 1 : 1.7)), el: path });
  };

  Mesh.prototype.set = function (t) {
    var eased = t * t * (3 - 2 * t);
    var deg = this.fused ? 45 - 4.5 * t : 45 - 34 * eased;
    var theta = deg * Math.PI / 180;
    var L = LATTICE.L * (this.fused ? 1 + 0.025 * t : 1);
    var ax = L * Math.cos(theta), ay = L * Math.sin(theta);
    var slipScale = this.fused ? 0 : 7 * eased;

    function place(u, v) {
      return [VIEW.cx + u * ax, VIEW.cy + v * ay];
    }

    this.fibers.forEach(function (fiber) {
      // unit normal to this fiber family, used to let loose fibers slide sideways
      var nx = fiber.family === 'A' ? -Math.sin(theta) : Math.sin(theta);
      var ny = Math.cos(theta);
      var dx = nx * fiber.slip * slipScale, dy = ny * fiber.slip * slipScale;
      var first = fiber.points[0], last = fiber.points[fiber.points.length - 1];
      var sign = fiber.family === 'A' ? 1 : -1;
      var all = [[first[0] - 0.45, first[1] - 0.45 * sign]].concat(fiber.points, [[last[0] + 0.45, last[1] + 0.45 * sign]]);
      fiber.el.setAttribute('points', all.map(function (point) {
        var xy = place(point[0], point[1]);
        return (xy[0] + dx).toFixed(1) + ',' + (xy[1] + dy).toFixed(1);
      }).join(' '));
    });

    this.nodes.forEach(function (node) {
      var xy = place(node.u, node.v);
      node.el.setAttribute('cx', xy[0].toFixed(1));
      node.el.setAttribute('cy', xy[1].toFixed(1));
    });

    // A cell keeps its area until the pore squeezes it
    var r0 = 0.36 * LATTICE.L;
    var ry = Math.min(r0, 0.62 * ay);
    var rx = Math.min(r0 * r0 / ry, 0.72 * ax);
    var squeeze = Math.min(1, Math.max(0, (1 - ry / r0) / 0.6));
    var bodyFill = mixColor([255, 224, 238], [86, 91, 134], squeeze);
    var nucleusFill = mixColor([237, 13, 109], [52, 56, 96], squeeze);
    this.cells.forEach(function (cell) {
      var xy = place(cell.u, cell.v);
      cell.body.setAttribute('cx', xy[0].toFixed(1));
      cell.body.setAttribute('cy', xy[1].toFixed(1));
      cell.body.setAttribute('rx', rx.toFixed(1));
      cell.body.setAttribute('ry', ry.toFixed(1));
      cell.body.setAttribute('fill', bodyFill);
      cell.body.setAttribute('stroke', squeeze > 0.5 ? '#A7ADD3' : 'none');
      cell.body.setAttribute('stroke-dasharray', squeeze > 0.5 ? '3 3' : 'none');
      cell.nucleus.setAttribute('cx', xy[0].toFixed(1));
      cell.nucleus.setAttribute('cy', xy[1].toFixed(1));
      cell.nucleus.setAttribute('rx', (rx * 0.36).toFixed(1));
      cell.nucleus.setAttribute('ry', (ry * 0.42).toFixed(1));
      cell.nucleus.setAttribute('fill', nucleusFill);
    });

    this.arrows.forEach(function (arrow) {
      var edge = VIEW.cx + arrow.dir * 170;
      var len = 4 + 18 * t;
      var tip = edge + arrow.dir * (len + 6);
      arrow.g.setAttribute('opacity', (0.25 + 0.75 * t).toFixed(2));
      arrow.shaft.setAttribute('x1', edge + arrow.dir * 3);
      arrow.shaft.setAttribute('x2', tip - arrow.dir * 4);
      arrow.head.setAttribute('points', [
        tip + ',' + VIEW.cy,
        (tip - arrow.dir * 7) + ',' + (VIEW.cy - 5),
        (tip - arrow.dir * 7) + ',' + (VIEW.cy + 5)
      ].join(' '));
    });

    var text;
    if (this.fused) {
      text = t < 0.12 ? 'Pores open. Cells intact.' : 'Pores hold their shape. Cells intact.';
    } else if (t < 0.12) {
      text = 'Pores open. Cells intact.';
    } else if (t < 0.5) {
      text = 'Pores narrowing. Cells under strain.';
    } else {
      text = 'Pores collapsed. Cells deformed.';
    }
    if (text !== this.stateText && this.stateEl) {
      this.stateText = text;
      this.stateEl.textContent = text;
    }
  };

  var demo = document.getElementById('mesh-demo');
  var slider = document.getElementById('tension');
  if (demo && slider) {
    var meshes = Array.prototype.map.call(demo.querySelectorAll('[data-mesh]'), function (panel) {
      return new Mesh(panel);
    });
    var touched = false;
    var frame = null;
    var current = 0;

    var apply = function (value) {
      var t = Math.min(1, Math.max(0, value / 100));
      current = value;
      slider.style.setProperty('--fill', (t * 100).toFixed(1) + '%');
      meshes.forEach(function (mesh) { mesh.set(t); });
    };

    slider.addEventListener('input', function () {
      touched = true;
      if (frame) cancelAnimationFrame(frame);
      apply(Number(slider.value));
    });
    ['pointerdown', 'keydown'].forEach(function (type) {
      slider.addEventListener(type, function () {
        touched = true;
        if (frame) cancelAnimationFrame(frame);
      });
    });

    // While the figure is on screen the tension is pulled and released in a slow loop.
    // The loop ends for good as soon as the visitor takes the slider.
    var target = 78;
    var PHASES = [
      { to: target, ms: 1900 },
      { ms: 2600 },
      { to: 12, ms: 1600 },
      { ms: 900 }
    ];
    var onScreen = false;
    var running = false;

    var play = function () {
      if (touched || running) return;
      if (reduceMotion) {
        slider.value = target;
        apply(target);
        return;
      }
      running = true;
      var index = 0;
      var from = current;
      var start = null;
      var step = function (now) {
        if (touched || !onScreen) {
          running = false;
          return;
        }
        if (start === null) start = now;
        var phase = PHASES[index];
        var p = Math.min(1, (now - start) / phase.ms);
        if (phase.to !== undefined) {
          var eased = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
          var value = from + (phase.to - from) * eased;
          slider.value = Math.round(value);
          apply(value);
        }
        if (p >= 1) {
          index = (index + 1) % PHASES.length;
          from = current;
          start = now;
        }
        frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    };

    if (hasObserver) {
      var demoSeen = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          onScreen = entry.isIntersecting;
          if (onScreen) window.setTimeout(play, 350);
        });
      }, { threshold: 0.4 });
      demoSeen.observe(demo.querySelector('.mesh-demo__stage'));
    } else {
      slider.value = target;
      apply(target);
    }
  }
})();
