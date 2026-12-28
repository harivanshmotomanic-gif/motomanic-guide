// 3D live demo: demo3d.start(element, {ctl, volt, parts, shaft, lang, skip}) and demo3d.stop()
window.demo3d = (() => {
  const L = {
    motor: ['मोटर', 'Motor'], ctl: ['कंट्रोलर', 'Controller'], batt: ['बैटरी', 'Battery'], mcb: ['MCB', 'MCB'], throttle: ['थ्रॉटल', 'Throttle'], ndr: ['N-D-R', 'N-D-R'],
    speed: ['1-2-3 स्पीड', '1-2-3 speed'], brake: ['ब्रेक', 'Brake'], key: ['चाबी', 'Key'], speedo: ['स्पीडोमीटर', 'Speedometer'], dcdc: ['कन्वर्टर', 'Converter'],
    light: ['लाइट', 'Light'], ind: ['इंडिकेटर', 'Indicator'], horn: ['हॉर्न', 'Horn'], buzz: ['रिवर्स बज़र', 'Reverse buzzer'],
    hold: ['दबाकर रखें', 'Press and hold'], on: ['चालू', 'ON'], off: ['बंद', 'OFF'], rev: ['दिशा उलटें: काला + हरा तार', 'Reverse direction: black + green wires'], joined: ['जुड़े हैं', 'joined'], apart: ['अलग हैं', 'apart'],
    build: ['सारे पार्ट जुड़ रहे हैं…', 'Connecting all the parts…'], sKey: ['डेमो: नीचे या 3D में चाबी दबाएँ।', 'Demo: press the key below or in 3D.'], sBrake: ['ब्रेक दबा है, मोटर की पावर बंद है।', 'Brake pressed: motor power is cut.'],
    sN: ['डेमो: स्विच N पर है। D या R चुनें।', 'Demo: the switch is on N. Choose D or R.'], sThr: ['डेमो: अब थ्रॉटल दबाकर रखें।', 'Demo: now press and hold the throttle.'],
    sF: ['मोटर आगे की दिशा में घूम रही है।', 'The motor is turning forward.'], sR: ['मोटर पीछे की दिशा में घूम रही है।', 'The motor is turning in reverse.'], sStop: ['मोटर रुक रही है।', 'The motor is slowing down.'],
    note: ['एक उंगली से घुमाएँ, दो उंगलियों से ज़ूम करें। यह समझाने वाला डेमो है, असली स्पीड अलग होगी।', 'Drag to turn, pinch or scroll to zoom. This is a demo for explanation; real speed will differ.'],
    tip: ['अब किसी भी पार्ट को छुएँ, उसके कनेक्शन दिखेंगे।', 'Now tap any part to see its connections.'], run: ['चाबी, स्विच और थ्रॉटल को सीधे दबाकर चलाएँ। कनेक्शन देखने के लिए डिटेल दबाएँ।', 'Press the key, switches and throttle to run them. Press Detail to see the connections.'], det: ['डिटेल', 'Detail'], of: ['के कनेक्शन', 'connections'], all: ['सब दिखाएँ', 'Show all'], zin: ['पास लाएँ', 'Zoom in'], zout: ['दूर करें', 'Zoom out'], home: ['पहले जैसा', 'Reset view'], full: ['पूरी स्क्रीन', 'Full screen'],
    c1: ['कौन सा तार कहाँ जाता है?', 'Which wire goes where?'], c1p: ['ऊपर Detail बटन दबाएँ', 'Press the Detail button above'], c2: ['अब कोई भी पार्ट छुएँ', 'Now touch any part'], c2p: ['उसके सारे तार चमकेंगे और नीचे लिखा आएगा कि कहाँ जुड़े हैं', 'All its wires light up, and the list below tells where they join'], c3: ['ऐसे ही दूसरे पार्ट भी छूकर देखें', 'Touch the other parts in the same way'], cx: ['बंद करें', 'Close'],
    fail: ['इस फ़ोन या ब्राउज़र में 3D नहीं चल पाया।', '3D could not run on this phone or browser.']
  };
  const COL = { red: 0xe01b24, black: 0x1b1c20, green: 0x149447, blue: 0x1565d8, white: 0xfafafa, yellow: 0xf7c600, brown: 0x7a4319, grey: 0x8d949e, purple: 0x7b2fbf, dblue: 0x15349c, sky: 0x22a4ea, orange: 0xff7a33 };
  // every link: parts it joins, wire colours, text
  const LK = {
    phase: [['motor', 'ctl'], ['yellow', 'green', 'blue', 'brown', 'grey', 'white'], ['मोटर के 6 मोटे तार → कंट्रोलर के उसी रंग के बोल्ट', '6 thick motor wires → bolts of the same colour on the controller']],
    hall: [['motor', 'ctl'], ['red', 'black', 'blue', 'yellow', 'green'], ['मोटर का हॉल सेंसर → कंट्रोलर का 5 तार वाला कपलर', 'Motor hall sensor → 5-wire coupler of the controller']],
    bplus: [['batt', 'mcb', 'ctl'], ['red'], ['बैटरी + → MCB → कंट्रोलर का + बोल्ट', 'Battery + → MCB → + bolt of the controller']],
    bminus: [['batt', 'ctl'], ['black'], ['बैटरी − → कंट्रोलर का बीच वाला − बोल्ट', 'Battery − → middle − bolt of the controller']],
    thr: [['throttle', 'ctl'], ['red', 'black', 'green'], ['थ्रॉटल → कंट्रोलर का 3 तार वाला कपलर', 'Throttle → 3-wire coupler of the controller']],
    ndr: [['ndr', 'ctl'], ['blue', 'black', 'white'], ['N-D-R स्विच → कंट्रोलर का 3 तार वाला कपलर', 'N-D-R switch → 3-wire coupler of the controller']],
    spd: [['speed', 'ctl'], ['yellow', 'black', 'brown'], ['1-2-3 स्विच → कंट्रोलर का 3 तार वाला कपलर', '1-2-3 switch → 3-wire coupler of the controller']],
    brk: [['brake', 'ctl'], ['black', 'white'], ['ब्रेक स्विच → कंट्रोलर का 2 तार वाला कपलर', 'Brake switch → 2-wire coupler of the controller']],
    keyb: [['key', 'ctl'], ['black'], ['चाबी का काला तार → कंट्रोलर का + बोल्ट', 'Black key wire → + bolt of the controller']],
    keyr: [['key', 'ctl'], ['red'], ['चाबी का लाल तार → कंट्रोलर का अकेला लाल तार', 'Red key wire → single red wire of the controller']],
    cvr: [['dcdc', 'ctl'], ['red'], ['कन्वर्टर का लाल तार → कंट्रोलर का अकेला लाल (इग्निशन) तार', 'Red converter wire → single red (ignition) wire of the controller']],
    cvb: [['dcdc', 'batt'], ['black'], ['कन्वर्टर का काला तार → बैटरी −', 'Black converter wire → battery −']],
    l_light: [['light', 'dcdc'], ['yellow', 'black'], ['लाइट: पीला ON/OFF स्विच से होकर + पर, − पर काला', 'Light: yellow through an ON/OFF switch to +, black to −']], l_ind: [['ind', 'dcdc'], ['yellow', 'black'], ['इंडिकेटर: पीला फ्लैशर और स्विच से होकर + पर, − पर काला', 'Indicator: yellow through the flasher and switch to +, black to −']],
    l_horn: [['horn', 'dcdc'], ['yellow', 'black'], ['हॉर्न: पीला बटन से होकर + पर, − पर काला', 'Horn: yellow through a push button to +, black to −']], l_buzz: [['buzz', 'dcdc', 'ndr'], ['yellow', 'blue'], ['रिवर्स बज़र: + पर कन्वर्टर का पीला, दूसरे तार पर N-D-R का नीला। R पर बजता है', 'Reverse buzzer: + on the yellow converter wire, other wire on the blue N-D-R wire. Sounds on R']],
    mspd: [['speedo', 'ctl'], ['yellow', 'purple'], ['स्पीडोमीटर का पीला तार → कंट्रोलर का अकेला बैंगनी तार', 'Yellow speedometer wire → single purple wire of the controller']],
    mred: [['speedo', 'ctl'], ['red'], ['स्पीडोमीटर का लाल तार → कंट्रोलर का अकेला लाल (इग्निशन) तार', 'Red speedometer wire → single red (ignition) wire of the controller']],
    mgnd: [['speedo', 'ctl'], ['green'], ['स्पीडोमीटर का हरा तार → − (ग्राउंड)', 'Green speedometer wire → − (ground)']],
    mlight: [['speedo', 'light'], ['dblue'], ['स्पीडोमीटर का गहरा नीला तार → हेडलाइट', 'Dark blue speedometer wire → headlight']],
    mind: [['speedo', 'ind'], ['sky', 'orange'], ['स्पीडोमीटर के आसमानी और नारंगी तार → इंडिकेटर', 'Sky blue and orange speedometer wires → indicators']],
    rv: [['ctl'], ['black', 'green'], ['अकेला काला + अकेला हरा → दिशा उलटने के लिए', 'Single black + single green → to reverse direction']]
  };
  let live = null;
  let shut = false; // the Detail guide was closed during this visit

  function start(el, o) {
    stop();
    const T = k => L[k][o.lang], has = p => o.parts.includes(p), acc = has('dcdc') ? ['light', 'ind', 'horn', 'buzz'].filter(has) : [];
    const seg = (id, a, v) => `<div class="seg" role="group" aria-label="${T(id)}">${id === 'ndr' ? '' : `<b>${T(id)}</b>`}${a.map(x => `<button data-c="${id}" data-x="${x}" aria-pressed="${x === v}">${x}</button>`).join('')}</div>`;
    el.innerHTML = `<div class="stage"><canvas></canvas><div class="tags"></div><div class="zoom"><button data-z="in" aria-label="${T('zin')}">+</button><button data-z="out" aria-label="${T('zout')}">−</button><button data-z="home" aria-label="${T('home')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 3-6.2M4 4v4.5h4.5"/></svg></button><button data-z="full" aria-pressed="false" aria-label="${T('full')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg></button></div><div class="fs"><p></p><button class="thr" data-fh="throttle">${T('throttle')}</button></div><button class="det" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h5a4 4 0 0 1 4 4v4a4 4 0 0 0 4 4h3M4 6v0M20 18v0"/><circle cx="4" cy="6" r="2.4"/><circle cx="20" cy="18" r="2.4"/></svg>${T('det')}</button><div class="co" role="status" hidden></div><svg class="hand" viewBox="0 0 48 60" aria-hidden="true" hidden><circle class="rp" cx="16" cy="12" r="10"/><path d="M12 12a4 4 0 0 1 8 0v18l2 .3V27a3.6 3.6 0 0 1 7.2 0v4a3.5 3.5 0 0 1 6.8 1v2a3.4 3.4 0 0 1 6 2.4V44c0 8-5 13-13 13h-3c-5 0-8-2-11-6L5.6 40c-2-3 2-6 4.6-3.6L12 38z"/></svg><span class="dmo">${o.lang ? 'DEMO' : 'डेमो'}</span><p class="tip" hidden>${T('run')}</p></div><div class="info" hidden></div><p class="say" role="status"></p><div class="ctrl" hidden>
      <div class="row"><button data-c="key" aria-pressed="false" class="tog"><b>${T('key')}</b> <span></span></button>${has('ndr') ? seg('ndr', ['N', 'D', 'R'], 'N') : ''}${has('speed') ? seg('speed', ['1', '2', '3'], '1') : ''}</div>
      <div class="row big"><button data-h="throttle" class="hold thr"><b>${T('throttle')}</b><span>${T('hold')}</span></button>${has('brake') ? `<button data-h="brake" class="hold brk"><b>${T('brake')}</b><span>${T('hold')}</span></button>` : ''}</div>
      ${acc.some(k => k !== 'buzz') ? `<div class="row">${['light', 'ind'].filter(k => acc.includes(k)).map(k => `<button data-c="${k}" class="tog" aria-pressed="false"><b>${T(k)}</b> <span></span></button>`).join('')}${['horn'].filter(k => acc.includes(k)).map(k => `<button data-h="${k}" class="hold"><b>${T(k)}</b></button>`).join('')}</div>` : ''}
      <div class="row"><button data-c="rev" class="tog" aria-pressed="false"><b>${T('rev')}</b> <span></span></button></div></div><p class="hint">${T('note')}</p>`;
    const stage = el.querySelector('.stage'), cv = el.querySelector('canvas'), tags = el.querySelector('.tags'), say = el.querySelector('.say'), ctrl = el.querySelector('.ctrl');
    let R;
    try { R = new THREE.WebGLRenderer({ canvas: cv, antialias: true }); } catch (e) { stage.hidden = true; say.textContent = T('fail'); return; }
    R.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R.outputEncoding = THREE.sRGBEncoding; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
    const sc = new THREE.Scene(); sc.background = new THREE.Color(0xd5dfeb);
    const cam = new THREE.PerspectiveCamera(32, 1, 1, 80), look = new THREE.Vector3(0, .3, .75);
    sc.add(new THREE.HemisphereLight(0xffffff, 0x9fb0c6, .75));
    const sun = new THREE.DirectionalLight(0xffffff, .85); sun.position.set(-5, 11, 6); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 8, bottom: -8, near: 1, far: 30 }); sun.shadow.bias = -.0008; sc.add(sun);
    const V = (x, y, z) => new THREE.Vector3(x, y, z);
    const mat = (c, r = .55, m = .1, x = {}) => new THREE.MeshStandardMaterial({ color: new THREE.Color(c).convertSRGBToLinear(), roughness: r, metalness: m, ...x });
    const alu = mat(0xd3d7db, .38, .25), dark = mat(0x202329, .6), steel = mat(0xb4bac2, .3, .35), white = mat(0xf4f3ee, .5), blue = mat(0x1787dc, .45), body = o.ctl === 'grey' ? mat(0x77828f, .5) : blue;
    const mesh = (g, m, p, par, x = 0, y = 0, z = 0) => { const a = new THREE.Mesh(g, m); a.position.set(...p); a.rotation.set(x, y, z); a.castShadow = a.receiveShadow = true; par.add(a); return a; };
    const box = (w, h, d, m, p, par, x, y, z) => mesh(new THREE.BoxGeometry(w, h, d), m, p, par, x, y, z);
    const cyl = (r, h, m, p, par, x, y, z, r2 = r, n = 32) => mesh(new THREE.CylinderGeometry(r2, r, h, n), m, p, par, x, y, z);
    const text = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'middle'; draw(g, w, h); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return new THREE.MeshStandardMaterial({ map: t, roughness: .6 }); };
    const face = (m, w, h, p, par, x = -Math.PI / 2, y = 0, z = 0) => { const a = mesh(new THREE.PlaneGeometry(w, h), m, p, par, x, y, z); a.castShadow = false; return a; };
    const H = Math.PI / 2, items = [], labels = [];
    const part = (id, x, z, ly = -.1, lz = 1) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.userData.act = id; sc.add(g); items.push(g); const e = document.createElement('button'); e.textContent = T(id); e.dataset.sel = id; tags.append(e); labels.push({ e, id, p: V(x, ly, z + lz), g }); return g; };
    const floor = mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: .2 }), [0, 0, 0], sc, -H); floor.castShadow = false;

    // ---- motor ----
    const M = part('motor', -2.05, -3.3, 0, 2.05), my = 1.12;
    cyl(.92, 1.9, alu, [0, my, 0], M, H); for (let i = 0; i < 30; i++) { const a = i / 30 * Math.PI * 2; if (Math.abs(a - H) < .55) continue; box(.05, .13, 1.9, alu, [Math.cos(a) * .96, my + Math.sin(a) * .96, 0], M, 0, 0, a - H); }
    cyl(1.05, .16, alu, [0, my, .98], M, H); cyl(.98, .55, dark, [0, my, -1.2], M, H); cyl(.55, .1, steel, [0, my, 1.1], M, H);
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + .5; cyl(.06, .06, steel, [Math.cos(a) * .82, my + Math.sin(a) * .82, 1.08], M, H, 0, 0, .06, 12); }
    box(1.25, .42, 1.2, blue, [0, my + 1.08, .1], M); [-.5, .5].forEach(x => [-.38, .5].forEach(z => cyl(.05, .04, steel, [x, my + 1.31, z], M, 0, 0, 0, .05, 10)));
    const shaft = new THREE.Group(); shaft.position.set(0, my, 1.1); M.add(shaft); const sl = o.shaft ? .95 : .62;
    cyl(.15, sl, steel, [0, 0, sl / 2], shaft, H); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; box(.05, .05, sl, steel, [Math.cos(a) * .155, Math.sin(a) * .155, sl / 2], shaft, 0, 0, a); }
    const wheel = text(256, 256, (g, w) => { g.fillStyle = '#e8ecf0'; g.fillRect(0, 0, w, w); g.fillStyle = '#ff6a13'; g.fillRect(100, 0, 56, 128); g.fillStyle = '#343a42'; g.beginPath(); g.arc(128, 128, 40, 0, 7); g.fill(); });
    cyl(.46, .12, steel, [0, 0, sl], shaft, H); mesh(new THREE.CircleGeometry(.46, 40), wheel, [0, 0, sl + .065], shaft);
    const arrow = new THREE.Group(); arrow.position.set(0, my, 1.2 + sl); M.add(arrow); const am = new THREE.MeshBasicMaterial({ color: 0x0c8f3c });
    const at = new THREE.Mesh(new THREE.TorusGeometry(.66, .045, 8, 40, 4.2), am), ah = new THREE.Mesh(new THREE.ConeGeometry(.14, .3, 16), am); ah.position.set(Math.cos(4.2) * .66, Math.sin(4.2) * .66, 0); ah.rotation.z = 4.2; arrow.add(at, ah); arrow.visible = false;

    // ---- controller (cable outlet faces the switches, bolts face the motor) ----
    const K = part('ctl', 0, 0, .3, .1), cg = new THREE.Group(); cg.rotation.y = Math.PI; K.add(cg);
    labels[labels.length - 1].p.set(0, .75, .2);
    box(3.3, .16, 1.6, alu, [0, .1, 0], cg); box(3.2, .24, 1.5, body, [0, .3, 0], cg); box(.95, .24, .85, body, [0, .5, -.22], cg); cyl(.2, .3, body, [0, .42, -.82], cg, H);
    const strip = (cs, x) => cs.forEach((c, i) => box(.27, .02, .16, mat(COL[c], .6), [x + i * .29, .43, -.12], cg)); strip(['yellow', 'green', 'blue'], -1.16); strip(['brown', 'grey', 'white'], .62);
    box(.86, .02, .34, mat(0xf2d22b, .6), [-.87, .43, -.4], cg); box(.86, .02, .34, white, [.91, .43, -.4], cg); box(.7, .02, .5, mat(0xf0a92b, .6), [0, .63, -.22], cg);
    const bolt = { plus: [-1.46, -.3], yellow: [-1.16, .22], green: [-.87, .22], blue: [-.58, .22], minus: [0, .5], brown: [.62, .22], grey: [.91, .22], white: [1.2, .22] };
    const bp = k => V(-bolt[k][0], .5, -bolt[k][1]);
    Object.values(bolt).forEach(b => { cyl(.1, .05, steel, [b[0], .44, b[1]], cg, 0, 0, 0, .1, 6); cyl(.055, .12, steel, [b[0], .5, b[1]], cg, 0, 0, 0, .055, 12); });

    // ---- battery and MCB ----
    const Bt = part('batt', 2.35, -3.5, 0, .95);
    box(2.2, 1.25, 1.25, mat(0x263a5e, .5), [0, .63, 0], Bt); box(2.24, .14, 1.29, dark, [0, 1.28, 0], Bt);
    face(text(512, 256, (g, w, h) => { g.fillStyle = '#263a5e'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = '700 150px "Baloo 2",sans-serif'; g.fillText(o.volt || '60V', w / 2, h / 2 + 8); }), 1.7, .85, [0, .66, .631], Bt, 0);
    cyl(.11, .2, mat(COL.red), [-.7, 1.42, .3], Bt); cyl(.11, .2, mat(COL.black), [.7, 1.42, .3], Bt);
    const plus = V(1.65, 1.52, -3.2), minus = V(3.05, 1.52, -3.2);
    const Mc = part('mcb', 1.5, -1.7, .1, .45); box(.34, .6, .5, white, [0, .3, 0], Mc); box(.14, .16, .12, mat(0x1565d8), [0, .52, .26], Mc);

    // ---- switches ----
    const fz = 2.95, X = { throttle: -3.25, ndr: -1.65, speed: -.05, brake: 1.55, key: 3.15 };
    const Th = part('throttle', X.throttle, fz, 0, .85); box(.8, .1, 1.25, dark, [0, .05, 0], Th); const ped = new THREE.Group(); ped.position.set(0, .16, .55); Th.add(ped);
    box(.72, .1, 1.2, mat(0x2c3138, .75), [0, 0, -.6], ped); for (let i = 0; i < 6; i++) box(.56, .04, .07, mat(0x555d68, .8), [0, .07, -.2 - i * .17], ped);
    const rocker = (id, a) => { const g = part(id, X[id], fz, 0, .6); box(.95, .42, .72, dark, [0, .21, 0], g); const r = new THREE.Group(); r.position.set(0, .44, 0); g.add(r); box(.76, .14, .5, mat(0x0f1114, .5), [0, 0, 0], r);
      const tx = v => text(384, 256, (c, w, h) => { c.fillStyle = '#0f1114'; c.fillRect(0, 0, w, h); c.font = '700 130px "Baloo 2",sans-serif'; a.forEach((s, i) => { c.fillStyle = s === v ? '#5dff8d' : '#e8ecf0'; c.fillText(s, 72 + i * 120, h / 2 + 10); }); });
      const f = face(tx(null), .74, .48, [0, .075, 0], r), ms = Object.fromEntries(a.map(v => [v, tx(v)])); return v => { f.material = ms[v]; r.rotation.z = -(a.indexOf(v) - 1) * .16; }; };
    const setNdr = has('ndr') ? rocker('ndr', ['N', 'D', 'R']) : null, setSpd = has('speed') ? rocker('speed', ['1', '2', '3']) : null;
    let bped = null; if (has('brake')) { const g = part('brake', X.brake, fz, 0, .6); box(.8, .08, .8, dark, [0, .04, 0], g); bped = new THREE.Group(); bped.position.set(0, .14, -.3); g.add(bped); box(.1, .08, .55, steel, [0, .12, .22], bped, -.35); box(.62, .1, .42, mat(0xb3261e, .6), [0, .3, .5], bped, .1); cyl(.09, .4, mat(0x111317), [.26, .25, -.2], g); }
    const Ky = part('key', X.key, fz, 0, .6); cyl(.32, .5, dark, [0, .25, 0], Ky); cyl(.27, .1, steel, [0, .54, 0], Ky); const kk = new THREE.Group(); kk.position.y = .6; Ky.add(kk); box(.08, .34, .16, steel, [0, .1, 0], kk); box(.12, .32, .46, dark, [0, .38, 0], kk); box(.13, .12, .24, steel, [0, .38, 0], kk);
    const kl = mesh(new THREE.SphereGeometry(.07, 12, 8), new THREE.MeshBasicMaterial({ color: 0x5b6675 }), [.25, .56, .3], Ky);

    let meter = null; if (has('speedo')) {
      const g = part('speedo', -3.3, .1, 0, .7), d = new THREE.Group(); d.position.set(0, .55, 0); d.rotation.x = -.7; g.add(d); box(1.5, .72, .14, mat(0x0c0d10, .35), [0, 0, 0], d); cyl(.1, .5, dark, [0, .22, -.12], g);
      const c = document.createElement('canvas'); c.width = 512; c.height = 236; const q = c.getContext('2d'), tx = new THREE.CanvasTexture(c); tx.encoding = THREE.sRGBEncoding; const f = new THREE.Mesh(new THREE.PlaneGeometry(1.4, .645), new THREE.MeshBasicMaterial({ map: tx })); f.position.z = .076; d.add(f); let old = '';
      meter = (on, v, l, r) => { const k = [on, v, l, r].join(); if (k === old) return; old = k; q.fillStyle = '#08090c'; q.fillRect(0, 0, 512, 236); if (on) { q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillStyle = '#fff'; q.font = '700 130px "Baloo 2",sans-serif'; q.fillText(v, 256, 104); for (let i = 0; i < 20; i++) { q.fillStyle = i < v / 5 ? '#37e06a' : '#2a3040'; q.fillRect(58 + i * 20, 184, 14, 26); }
        q.fillStyle = r ? '#ffa31a' : '#2a3040'; q.beginPath(); q.moveTo(28, 60); q.lineTo(74, 30); q.lineTo(74, 90); q.fill(); q.beginPath(); q.moveTo(484, 60); q.lineTo(438, 30); q.lineTo(438, 90); q.fill(); q.fillStyle = l ? '#3b8bff' : '#2a3040'; q.beginPath(); q.arc(420, 142, 20, -H, H); q.fill(); [128, 142, 156].forEach(y => q.fillRect(378, y - 3, 32, 6)); } tx.needsUpdate = true; }; meter(0, 0, 0, 0); }

    // ---- 12V side ----
    const ld = {}; if (has('dcdc')) {
      const D = part('dcdc', 3.2, .25, 0, .85); box(.8, .4, 1.15, alu, [0, .24, 0], D); box(.84, .44, .05, steel, [0, .24, .58], D); box(.84, .44, .05, steel, [0, .24, -.58], D);
      const z = 4.95, a = part('light', -2.4, z, 0, .6), b = part('ind', -.8, z, 0, .6), c = part('horn', .8, z, 0, .6), d = part('buzz', 2.4, z, 0, .6);
      cyl(.34, .4, dark, [0, .42, -.1], a, H, 0, 0, .42); ld.light = mesh(new THREE.CircleGeometry(.36, 32), mat(0xf6f2dd, .3, 0, { emissive: 0xffe9a0, emissiveIntensity: 0 }), [0, .42, .11], a);
      ld.beam = new THREE.Mesh(new THREE.ConeGeometry(.95, 1.9, 32, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff2b0, transparent: true, opacity: .75, depthWrite: false, alphaMap: (() => { const c = document.createElement('canvas'); c.width = 4; c.height = 64; const g = c.getContext('2d'), q = g.createLinearGradient(0, 0, 0, 64); q.addColorStop(0, '#fff'); q.addColorStop(1, '#000'); g.fillStyle = q; g.fillRect(0, 0, 4, 64); return new THREE.CanvasTexture(c); })() })); ld.beam.rotation.x = -H; ld.beam.position.set(0, .42, 1.05); ld.beam.visible = false; a.add(ld.beam);
      ld.ind = box(.62, .32, .24, mat(0xf08a1c, .4, 0, { emissive: 0xff7a00, emissiveIntensity: 0 }), [0, .34, 0], b); box(.7, .14, .3, dark, [0, .1, 0], b);
      cyl(.12, .55, mat(0xc7302b), [0, .4, -.05], c, H, 0, 0, .4); cyl(.16, .22, dark, [0, .4, -.4], c, H); cyl(.32, .28, dark, [0, .15, 0], d); cyl(.08, .02, steel, [0, .3, 0], d);
      const ring = (p, y) => [0, 1, 2].map(i => { const r = new THREE.Mesh(new THREE.TorusGeometry(.4, .025, 6, 32), new THREE.MeshBasicMaterial({ color: 0x0b62c4, transparent: true })); r.position.set(0, .4, 0); r.visible = false; r.userData.i = i; if (y) r.rotation.x = H; p.add(r); return r; }); ld.horn = ring(c, 0); ld.buzz = ring(d, 1);
    }

    // ---- wires ----
    const wires = [], flows = []; let lk = '';
    const wire = (pts, c, r = .035, flow) => { const cu = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), g = new THREE.TubeGeometry(cu, 60, r, 7), m = new THREE.Mesh(g, mat(COL[c] ?? c, .45)); m.castShadow = true; sc.add(m); wires.push({ g, m, cu, r, lk, n: g.index.count }); if (flow) { const ds = [0, 1, 2, 3].map(i => { const s = new THREE.Mesh(new THREE.SphereGeometry(r > .06 ? r * 1.35 : r * 1.75, 10, 8), new THREE.MeshBasicMaterial({ color: 0xfff27a })); s.visible = false; sc.add(s); return s; }); flows.push({ cu, ds, k: flow, t: 0, w: wires[wires.length - 1] }); } };
    lk = 'phase'; ['yellow', 'green', 'blue', 'brown', 'grey', 'white'].forEach((c, i) => { const b = bp(c), e = V(-1.6 - i * .16, 1.98, -2.6); wire([b, V(b.x - .05, .62, b.z - .35), V(b.x * .55 - .75, .5, -1.35), V(e.x + .15, 1.3, -1.85), e], c, .05, 'phase'); });
    { const p = bp('plus'), n = bp('minus'); lk = 'bplus'; wire([plus, V(1.55, 1.7, -2.8), V(1.4, 1.15, -2.3), V(1.5, .6, -1.78)], 'red', .075, 'main'); wire([V(1.5, .12, -1.45), V(1.62, .2, -.9), V(1.78, .5, -.1), V(p.x + .1, .62, p.z), p], 'red', .075, 'main'); lk = 'bminus'; wire([n, V(0, .62, -.95), V(.45, .12, -1.9), V(2.1, .08, -2.5), V(3.45, .25, -2.65), V(3.62, 1.3, -2.85), minus], 'black', .075); }
    const out = V(0, .42, .95), fan = (i, n) => (i - (n - 1) / 2) * .075;
    const lead = (cs, to, k, side = 0) => { const cp = V(to.x * .86, .14, to.z - 1.02); cs.forEach((c, i) => wire([V(fan(i, cs.length) * .6, .42, .95), V(to.x * .14 + fan(i, cs.length), .3, 1.18), V(cp.x * .8 + fan(i, cs.length), .1, cp.z - .32), V(cp.x + fan(i, cs.length), .13, cp.z - .1)], c, .03, i ? 0 : k)); const g = new THREE.Group(); g.position.copy(cp); g.userData.link = lk; sc.add(g); items.push(g); box(.34, .16, .26, white, [0, 0, 0], g); box(.28, .13, .2, white, [0, 0, .2], g); wire([V(cp.x, .13, cp.z + .28), V(cp.x + (to.x - cp.x) * .5, .1, cp.z + .42), to], 'black', .05); };
    lk = 'thr'; lead(['red', 'black', 'green'], V(X.throttle, .1, fz - .6), 'thr');
    lk = 'ndr'; if (setNdr) lead(['blue', 'black', 'white'], V(X.ndr, .2, fz - .35), 'sig'); lk = 'spd'; if (setSpd) lead(['yellow', 'black', 'brown'], V(X.speed, .2, fz - .35), 'sig'); lk = 'brk'; if (bped) lead(['black', 'white'], V(X.brake + .26, .2, fz - .5), 'brk');
    { const p = bp('plus'); lk = 'keyb'; wire([p, V(p.x + .3, .62, p.z + .1), V(2.25, .1, .9), V(2.75, .07, 1.7), V(X.key + .1, .15, fz - .35)], 'black', .035, 'key'); } lk = 'keyr'; wire([V(X.key - .1, .12, fz - .3), V(2.2, .08, 1.75), V(.9, .3, 1.25), V(.08, .42, .95)], 'red', .035, 'key');
    if (meter) { lk = 'mspd'; wire([V(-.05, .42, .95), V(-.9, .15, 1.25), V(-2.2, .08, 1.05), V(-3.0, .15, .1)], 'purple', .035, 'phase'); lk = 'mred'; wire([V(.9, .3, 1.25), V(.2, .1, 1.5), V(-1.6, .07, 1.3), V(-2.7, .08, .95), V(-3.15, .15, .1)], 'red', .03, 'key'); const n = bp('minus'); lk = 'mgnd'; wire([n, V(-.4, .55, -.95), V(-1.9, .1, -1.0), V(-2.8, .08, -.6), V(-3.25, .2, -.05)], 'green', .03);
      if (has('dcdc')) { [['dblue', -2.55, 0, 'light'], ['sky', -1.0, 1, 'ind'], ['orange', -.9, 2, 'ind']].forEach(([c, x, i, k]) => { lk = i ? 'mind' : 'mlight'; wire([V(x, .2, 4.75), V(x - .25, .05, 4.3 - i * .05), V(-3.7 - i * .05, .05, 4.1 - i * .05), V(-4.0 - i * .05, .05, 2.6), V(-3.95 - i * .05, .07, .8), V(-3.45, .2, .05)], c, .026, i === 2 ? 0 : k); }); } }
    lk = 'hall'; ['red', 'black', 'blue', 'yellow', 'green'].forEach((c, i) => wire([V(-.08 - i * .02, .4, .95), V(-1.1, .12 + i * .01, 1.0 + i * .045), V(-2.15 - i * .05, .08, .3), V(-2.75 - i * .05, .12, -1.2), V(-3.0 - i * .03, .9, -2.5), V(-2.6, 2.0, -2.75 - i * .05)], c, .022, i ? 0 : 'phase'));
    const rv = [V(.35, .1, 1.62), V(.62, .1, 1.62)]; // reversing pair
    { const a = new THREE.Group(), b = new THREE.Group(); a.position.copy(rv[0]); b.position.copy(rv[1]); sc.add(a, b); items.push(a, b); box(.2, .12, .2, white, [0, 0, 0], a); box(.2, .12, .2, white, [0, 0, 0], b); ld.rv = b; lk = 'rv'; a.userData.link = b.userData.link = lk; wire([V(.02, .42, .95), V(.25, .2, 1.2), V(.3, .1, 1.56)], 'black', .028); wire([V(.05, .42, .95), V(.6, .22, 1.15), V(.72, .1, 1.58)], 'green', .028); }
    if (has('dcdc')) { lk = 'cvr'; wire([V(2.2, .09, 1.75), V(2.32, .1, 1.25), V(2.5, .2, .7), V(2.82, .26, .4)], 'red', .035, 'key'); { const j = new THREE.Group(); j.position.set(2.2, .09, 1.75); sc.add(j); items.push(j); mesh(new THREE.SphereGeometry(.085, 14, 10), mat(COL.red), [0, 0, 0], j); } lk = 'cvb'; wire([minus, V(3.6, 1.3, -2.5), V(3.65, .4, -1.2), V(3.4, .3, -.4)], 'black', .035);
      [['light', -2.4], ['ind', -.8], ['horn', .8], ['buzz', 2.4]].forEach(([k, x], i) => { lk = 'l_' + k; wire([V(3.1, .2, .85), V(2.45 - i * .02, .06, 2.0), V(2.4, .05, 3.7), V(x + .35, .05, 4.12), V(x + .06, .2, 4.72)], 'yellow', .03, k); if (k !== 'buzz') { const sb = new THREE.Group(); sb.position.set(x + .35, .1, 4.12); sb.userData.link = lk; sc.add(sb); items.push(sb); box(.24, .16, .2, dark, [0, 0, 0], sb); box(.12, .06, .1, mat(k === 'horn' ? 0xe01b24 : k === 'ind' ? 0xff9d00 : 0x1f8a3b), [0, .1, 0], sb); wire([V(3.3, .2, .85), V(2.55, .06, 2.1), V(2.5, .05, 3.8), V(x + .25, .05, 4.22), V(x - .06, .2, 4.72)], 'black', .03); } else if (setNdr) wire([V(-1.5, .13, 1.4), V(-.98, .1, 1.72), V(-.85, .06, 2.6), V(-.85, .05, 3.6), V(-.2, .05, 4.3), V(1.9, .05, 4.36), V(x - .06, .2, 4.72)], 'blue', .035, k); }); }

    // ---- take away the 12V items that were not chosen, with their wires ----
    if (has('dcdc')) ['light', 'ind', 'horn', 'buzz'].filter(k => !acc.includes(k)).forEach(k => {
      const l = labels.find(q => q.id === k); sc.remove(l.g); items.filter(q => q.userData.link === 'l_' + k).forEach(q => { sc.remove(q); items.splice(items.indexOf(q), 1); }); l.e.remove(); labels.splice(labels.indexOf(l), 1); items.splice(items.indexOf(l.g), 1);
      wires.filter(w => w.lk === 'l_' + k || w.lk === 'm' + k).forEach(w => { sc.remove(w.m); wires.splice(wires.indexOf(w), 1); const f = flows.findIndex(q => q.w === w); if (f >= 0) { flows[f].ds.forEach(d => sc.remove(d)); flows.splice(f, 1); } });
    });

    // ---- state ----
    const S = { key: 0, ndr: setNdr ? 'N' : 'D', speed: setSpd ? '1' : '3', throttle: 0, brake: 0, light: 0, ind: 0, horn: 0, buzz: 0, rev: 0, w: 0, p: 0, b: 0 };
    let ac = null, tone = {};
    const sound = (k, on) => { try { if (on && !tone[k]) { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); const g = ac.createGain(); g.gain.value = .07; g.connect(ac.destination); tone[k] = (k === 'horn' ? [392, 494] : [2100]).map(f => { const q = ac.createOscillator(); q.type = 'square'; q.frequency.value = f; q.connect(g); q.start(); return q; }); } else if (!on && tone[k]) { tone[k].forEach(q => q.stop()); tone[k] = null; } } catch (e) { } };
    function sync() { el.querySelectorAll('[data-c]').forEach(b => { const k = b.dataset.c, x = b.dataset.x; b.setAttribute('aria-pressed', x ? S[k] === x : !!S[k]); const q = b.querySelector('span'); if (q) q.textContent = k === 'rev' ? T(S.rev ? 'joined' : 'apart') : T(S[k] ? 'on' : 'off'); }); el.querySelectorAll('[data-h]').forEach(b => b.classList.toggle('dn', !!S[b.dataset.h])); if (setNdr) setNdr(S.ndr); if (setSpd) setSpd(S.speed); }
    const cyc = (k, a) => S[k] = a[(a.indexOf(S[k]) + 1) % 3];
    const tap = (k, x) => { if (x) S[k] = x; else if (k === 'ndr') cyc(k, ['N', 'D', 'R']); else if (k === 'speed') cyc(k, ['1', '2', '3']); else S[k] = S[k] ? 0 : 1; if (!S.key) { sound('horn', 0); sound('buzz', 0); } sync(); };
    const hold = (k, v) => { S[k] = v; if (k === 'horn' || k === 'buzz') sound(k, v && S.key); sync(); };
    const release = () => ['throttle', 'brake', 'horn'].forEach(k => S[k] && hold(k, 0));
    ctrl.addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (b) tap(b.dataset.c, b.dataset.x); });
    ctrl.addEventListener('pointerdown', e => { const b = e.target.closest('[data-h]'); if (b) { e.preventDefault(); b.focus({ preventScroll: true }); hold(b.dataset.h, 1); } });
    ctrl.addEventListener('contextmenu', e => e.preventDefault());
    ctrl.addEventListener('keydown', e => { const b = e.target.closest('[data-h]'); if (b && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); if (!e.repeat) hold(b.dataset.h, 1); } }); ctrl.addEventListener('keyup', release);
    addEventListener('pointerup', release); addEventListener('pointercancel', release); addEventListener('blur', release);

    // ---- camera: turn all the way round, zoom, pan ----
    let yaw = .0, pit = .86, dist = 20, ready = false, z = 1, tz = 1; const ray = new THREE.Raycaster(), PI2 = Math.PI * 2, lim = (a, b, v) => Math.max(a, Math.min(b, v));
    const zf = acc.length ? 5.75 : 3.95; look.z = acc.length ? .7 : -.15; const home = look.clone(), aim = look.clone(); let ty = null, tp = null;
    const place = d => { cam.position.set(look.x + d * Math.sin(yaw) * Math.cos(pit), look.y + d * Math.sin(pit), look.z + d * Math.cos(yaw) * Math.cos(pit)); cam.lookAt(look); cam.updateMatrixWorld(); };
    const fit = () => { const w = stage.clientWidth, h = stage.clientHeight; if (!w) return; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); const y0 = yaw, p0 = pit, l0 = look.clone(); yaw = 0; pit = .86; look.copy(home); for (dist = 10; dist < 50; dist += .25) { place(dist); if ([[-4, 0, zf], [4, 0, zf], [-3.9, 0, 3.6], [4.25, 0, 0], [-3.1, 2.5, -4.6], [3.6, 1.6, -4.2]].every(q => { const v = V(...q).project(cam); return Math.abs(v.x) < .97 && Math.abs(v.y) < .95; })) break; } yaw = y0; pit = p0; look.copy(l0); };
    const ro = new ResizeObserver(fit); ro.observe(stage);
    const zoomTo = v => { tz = lim(.7, 5, v); };
    const keep = () => { aim.set(lim(-4.5, 4.5, aim.x), lim(0, 2, aim.y), lim(-5, 5.5, aim.z)); };
    // names let the fingers through, so zooming and turning also work on top of them; a tap on a name still chooses its part
    const onName = (e, m) => { let b = null, bd = 1e9; if (detail) labels.forEach(l => { if (l.e.style.visibility === 'hidden') return; const q = l.e.getBoundingClientRect(); if (e.clientX < q.left - m || e.clientX > q.right + m || e.clientY < q.top - m || e.clientY > q.bottom + m) return; const d = Math.hypot(e.clientX - (q.left + q.right) / 2, e.clientY - (q.top + q.bottom) / 2); if (d < bd) { bd = d; b = l.id; } }); return b; };
    const pick = e => onName(e, 3) || pick3(e) || onName(e, 14);
    const pick3 = e => { const r = cv.getBoundingClientRect(); ray.setFromCamera({ x: (e.clientX - r.left) / r.width * 2 - 1, y: 1 - (e.clientY - r.top) / r.height * 2 }, cam); let wire = null; for (const h of ray.intersectObjects(items, true)) { let q = h.object; while (q && !q.userData.act && !q.userData.link) q = q.parent; if (!q) continue; if (q.userData.act) return q.userData.act; wire = wire || { ids: LK[q.userData.link][0], p: h.point }; }
      // only a wire was touched: take the part at the nearer end of it
      if (wire) { const far = i => { const l = labels.find(x => x.id === i); return l ? Math.hypot(l.g.position.x - wire.p.x, l.g.position.z - wire.p.z) : 99; }; return wire.ids.slice().sort((a, b) => far(a) - far(b))[0]; } };
    // zooming keeps the spot under the fingers (or the mouse) in place; a touched part stays in the middle instead
    const toSpot = (cx, cy, v) => { const z0 = tz; zoomTo(v); if (sel || tz === z0) return; const r = cv.getBoundingClientRect(), hit = V(0, 0, 0); ray.setFromCamera({ x: (cx - r.left) / r.width * 2 - 1, y: 1 - (cy - r.top) / r.height * 2 }, cam); if (tz <= 1) return void aim.copy(home); if (!ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -.4), hit)) return; aim.lerp(hit, 1 - z0 / tz); keep(); };
    const RR = { motor: 1.95, ctl: 1.95, batt: 1.4, mcb: .45, throttle: .88, speedo: .9, dcdc: .82 };
    const goPart = k => { const g = labels.find(l => l.id === k).g; aim.set(g.position.x, .4, g.position.z); keep(); };
    const pt = new Map(); let st = null, held = false, detail = false; const HOLD = ['throttle', 'brake', 'horn'], TAP = ['key', 'ndr', 'speed', 'light', 'ind'];
    cv.addEventListener('pointerdown', e => { if (!ready) return; pt.set(e.pointerId, { x: e.clientX, y: e.clientY }); try { cv.setPointerCapture(e.pointerId); } catch (x) { } ty = tp = null; if (pt.size === 1) { const k = pick(e); st = { x: e.clientX, y: e.clientY, k }; held = !detail && HOLD.includes(k); if (held) { tip.hidden = true; hold(k, 1); } } else { st = null; if (held) { held = false; release(); } } });
    cv.addEventListener('pointermove', e => { const a = pt.get(e.pointerId); if (!a) return; const dx = e.clientX - a.x, dy = e.clientY - a.y;
      if (pt.size === 1) { if (held) return; if (st) { if (Math.hypot(e.clientX - st.x, e.clientY - st.y) < 8) return; st = null; a.x = e.clientX; a.y = e.clientY; return; } yaw = (yaw - dx * .009) % PI2; pit = lim(.06, 1.52, pit + dy * .007); }
      else if (pt.size === 2) { const o2 = [...pt.entries()].find(q => q[0] !== e.pointerId)[1], d0 = Math.hypot(a.x - o2.x, a.y - o2.y), d1 = Math.hypot(e.clientX - o2.x, e.clientY - o2.y); if (d0 > 5) { toSpot((e.clientX + o2.x) / 2, (e.clientY + o2.y) / 2, tz * d1 / d0); z = tz; } const s = 2 * dist / z * Math.tan(cam.fov * Math.PI / 360) / stage.clientHeight * .5; aim.x -= (Math.cos(yaw) * dx + Math.sin(yaw) * dy) * s; aim.z -= (-Math.sin(yaw) * dx + Math.cos(yaw) * dy) * s; keep(); look.copy(aim); }
      a.x = e.clientX; a.y = e.clientY; });
    const up = e => { if (st && pt.size === 1 && !held && e.type === 'pointerup') { if (detail) { if (st.k) select(st.k); } else if (TAP.includes(st.k)) { tip.hidden = true; tap(st.k); } } pt.delete(e.pointerId); st = null; if (!pt.size) held = false; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    // the wheel moves the page as usual; it zooms only after a click in the 3D, until the mouse leaves it
    let wz = false; stage.addEventListener('pointerdown', () => { wz = true; }); stage.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') wz = false; });
    cv.addEventListener('wheel', e => { if (!ready || !(wz || e.ctrlKey || stage.classList.contains('full'))) return; e.preventDefault(); toSpot(e.clientX, e.clientY, tz * Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0015))); }, { passive: false });
    stage.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || !ready) return; if (b.classList.contains('det')) { detail = !detail; if (detail && cs === 1) coach(2); else if (!detail && cs === 2) coach(0); b.setAttribute('aria-pressed', detail); stage.classList.toggle('dm', detail); select(null); tip.textContent = T(detail ? 'tip' : 'run'); note(); return; } if (b.dataset.sel) return select(b.dataset.sel === sel ? null : b.dataset.sel);
      if (b.dataset.fh) return; if (b.dataset.z === 'full') return full(!stage.classList.contains('full')); if (b.dataset.z === 'home') { if (sel) select(null); tz = 1; aim.copy(home); yaw = ((yaw + Math.PI) % PI2 + PI2) % PI2 - Math.PI; ty = 0; tp = .86; } else { if (b.dataset.z === 'in' && sel) goPart(sel); zoomTo(tz * (b.dataset.z === 'in' ? 1.4 : 1 / 1.4)); if (tz <= 1) aim.copy(home); } });

    // ---- pick a part: its wires stay bright, the rest fade ----
    let sel = null, extra = [], tmr = 0; const note = () => { clearTimeout(tmr); tip.hidden = !!cs; if (!cs) tmr = setTimeout(() => { tip.hidden = true; }, 6000); };
    // two-step guide for the Detail button: arrow to the button, then a finger on a part. It stops once the person has done it
    let cs = 0; const co = el.querySelector('.co'), hand = el.querySelector('.hand'), det = el.querySelector('.det');
    const learnt = v => { try { return v ? localStorage.setItem('motomanic-detail', '1') : localStorage.getItem('motomanic-detail'); } catch (e) { return null; } };
    function coach(n) { cs = n; co.hidden = !n; co.className = 'co s' + n; if (n === 2) hand.removeAttribute('hidden'); else hand.setAttribute('hidden', ''); det.classList.toggle('pul', n === 1); if (!n) return; tip.hidden = true; clearTimeout(tmr);
      co.innerHTML = `${n === 1 ? '<svg class="ar" viewBox="0 0 40 46" aria-hidden="true"><path d="M20 43V7M6 20 20 5l14 15"/></svg>' : ''}<div><b>${T('c' + n)}</b><p>${T('c' + n + 'p')}</p></div><button data-cx aria-label="${T('cx')}">✕</button>`; }
    co.addEventListener('click', e => { e.stopPropagation(); if (e.target.closest('[data-cx]')) { shut = true; coach(0); if (detail) note(); } }); const info = el.querySelector('.info'), tip = el.querySelector('.tip');
    const hex = c => '#' + COL[c].toString(16).padStart(6, '0');
    function select(k) {
      const first = k && cs; if (first) { learnt(1); coach(0); }
      // the camera goes to the touched part, small parts closer; Show all brings the whole picture back
      if (k && k !== sel) { goPart(k); zoomTo(Math.max(tz, lim(1.5, 3, 2.2 / Math.sqrt(RR[k] || .72)))); } else if (!k && sel) { zoomTo(1); aim.copy(home); }
      else if (k && ready) goPart(k);
      sel = k; extra.forEach(m => { sc.remove(m); m.geometry.dispose(); }); extra = []; tip.hidden = true;
      const ids = k ? Object.keys(LK).filter(i => LK[i][0].includes(k) && wires.some(w => w.lk === i)) : [], near = new Set(ids.flatMap(i => LK[i][0]));
      wires.forEach(w => { const on = !k || ids.includes(w.lk), m = w.m.material; if (m.transparent === on) { m.transparent = !on; m.needsUpdate = true; } m.opacity = on ? 1 : .1; m.depthWrite = on; w.m.castShadow = on; w.on = on;
        if (k && on) { const h = new THREE.Mesh(new THREE.TubeGeometry(w.cu, 60, w.r + .035, 8), new THREE.MeshBasicMaterial({ color: 0xffd400, side: THREE.BackSide })); sc.add(h); extra.push(h); } });
      labels.forEach(l => { l.e.classList.toggle('me', l.id === k); l.e.classList.toggle('far', !!k && !near.has(l.id)); l.e.classList.toggle('lit', !!k && near.has(l.id) && l.id !== k);
        if (k && near.has(l.id)) { const rr = RR[l.id] || .72, c = new THREE.Mesh(new THREE.RingGeometry(rr, rr + (l.id === k ? .16 : .08), 48), new THREE.MeshBasicMaterial({ color: l.id === k ? 0xffb700 : 0x16a34a })); c.rotation.x = -H; c.position.set(l.g.position.x, .015, l.g.position.z); sc.add(c); extra.push(c); } });
      info.hidden = !k; if (!k) { if (detail) note(); return; } if (first) { tip.textContent = T('c3'); tip.hidden = false; clearTimeout(tmr); tmr = setTimeout(() => { tip.hidden = true; }, 5000); }
      info.innerHTML = `<div class="ih"><h2>${o.lang ? `${T(k)} ${T('of')}` : `${T(k)} ${T('of')}`}</h2><button data-all>${T('all')}</button></div><ul>${ids.map(i => `<li><span>${LK[i][1].map(c => `<i style="background:${hex(c)}"></i>`).join('')}</span><b>${LK[i][2][o.lang]}</b></li>`).join('')}</ul>`;
    }
    const full = on => { stage.classList.toggle('full', on); el.querySelector('[data-z=full]').setAttribute('aria-pressed', on); document.documentElement.style.overflow = on ? 'hidden' : ''; if (on && detail) select(sel); try { if (on) { const q = stage.requestFullscreen && stage.requestFullscreen(); q && q.catch(() => { }); } else if (document.fullscreenElement) document.exitFullscreen(); } catch (e) { } };
    const fsc = () => { if (!document.fullscreenElement && stage.classList.contains('full')) full(false); }, esc = e => { if (e.key === 'Escape' && stage.classList.contains('full')) full(false); }; document.addEventListener('fullscreenchange', fsc); addEventListener('keydown', esc);
    const fb = el.querySelector('[data-fh]'); fb.addEventListener('pointerdown', e => { e.preventDefault(); hold('throttle', 1); }); fb.addEventListener('contextmenu', e => e.preventDefault());
    info.addEventListener('click', e => { if (e.target.closest('[data-all]')) select(null); });

    // ---- loop ----
    const calm = o.skip || matchMedia('(prefers-reduced-motion:reduce)').matches, order = items.slice(), DUR = calm ? 0 : 5.2, ease = t => 1 - Math.pow(1 - t, 3), clamp = t => Math.max(0, Math.min(1, t));
    let t0 = 0, last = 0, raf = 0, tb = 0, msg = '';
    const tell = m => { if (m !== msg) { msg = m; say.textContent = T(m); el.querySelector('.fs p').textContent = T(m); } };
    function step(dt, t) {
      if (!ready) { const q = DUR ? t / DUR : 1; order.forEach((g, i) => { const k = ease(clamp((q * 1.9 - i / order.length * .8) / .35)); g.scale.setScalar(Math.max(.001, k)); g.position.y = g.userData.y + (1 - k) * 2.6; });
        wires.forEach((w, i) => w.g.setDrawRange(0, Math.floor(w.n * clamp((q * 1.9 - .8 - i / wires.length * .75) / .3) / 42) * 42)); yaw = (1 - ease(clamp(q))) * -.7; tell('build');
        if (q >= 1) { ready = true; wires.forEach(w => w.g.setDrawRange(0, Infinity)); order.forEach(g => { g.scale.setScalar(1); g.position.y = g.userData.y; }); yaw = 0; ctrl.hidden = false; if (!learnt() && !shut) coach(1); else note(); sync(); } else return; }
      S.p += (S.throttle - S.p) * Math.min(1, dt * 7); S.b += (S.brake - S.b) * Math.min(1, dt * 10);
      const run = S.key && S.ndr !== 'N' && !S.brake, dir = (S.ndr === 'R' ? -1 : 1) * (S.rev ? -1 : 1), lim = { 1: .4, 2: .7, 3: 1 }[S.speed], tg = run ? dir * lim * (S.p > .03 ? S.p : 0) : 0;
      S.w += (tg - S.w) * Math.min(1, dt * (S.brake ? 5 : Math.abs(tg) > Math.abs(S.w) ? 1.8 : 1.1)); if (Math.abs(S.w) < .004 && !tg) S.w = 0;
      shaft.rotation.z -= S.w * 15 * dt; arrow.visible = Math.abs(S.w) > .03; arrow.scale.x = S.w > 0 ? 1 : -1; arrow.rotation.z -= S.w * 3 * dt;
      ped.rotation.x = .42 * (1 - S.p) + .02; if (bped) bped.rotation.x = S.b * .3; kk.rotation.y += ((S.key ? H : 0) - kk.rotation.y) * Math.min(1, dt * 9); kl.material.color.set(S.key ? 0x16c451 : 0x5b6675);
      if (meter) meter(S.key ? 1 : 0, Math.round(Math.abs(S.w) * 100), S.light ? 1 : 0, S.ind && tb % .8 < .4 ? 1 : 0);
      ld.rv.position.x = rv[1].x - (S.rev ? .07 : 0);
      S.buzz = S.key && S.ndr === 'R' && acc.includes('buzz') ? 1 : 0; sound('buzz', S.buzz && tb % .9 < .45);
      if (ld.light) { ld.light.material.emissiveIntensity = S.key && S.light ? 1.3 : 0; ld.beam.visible = !!(S.key && S.light); tb += dt; ld.ind.material.emissiveIntensity = S.key && S.ind && tb % .8 < .4 ? .75 : 0; ['horn', 'buzz'].forEach(k => ld[k].forEach(r => { r.visible = !!(S.key && S[k]); const f = (tb * 1.6 + r.userData.i / 3) % 1; r.scale.setScalar(.6 + f * 1.1); r.material.opacity = 1 - f; if (k === 'horn') r.position.z = .3 + f * .9; else r.position.y = .35 + f * .7; })); }
      const on = { phase: Math.abs(S.w) > .02, main: S.key, thr: S.key && S.p > .05, brk: S.brake && S.key, sig: S.key && S.ndr !== 'N', key: S.key, light: S.key && S.light, ind: S.key && S.ind, horn: S.key && S.horn, buzz: S.key && S.buzz };
      flows.forEach(f => { const a = !!on[f.k] && (!sel || f.w.on); f.t = (f.t + dt * (f.k === 'phase' || f.k === 'main' ? .25 + Math.abs(S.w) * .8 : .35)) % 1; f.ds.forEach((s, i) => { s.visible = a; if (a) s.position.copy(f.cu.getPoint((f.t + i / 4) % 1)); }); });
      tell(!S.key ? 'sKey' : S.brake ? 'sBrake' : S.ndr === 'N' ? (S.w ? 'sStop' : 'sN') : S.throttle ? (dir > 0 ? 'sF' : 'sR') : S.w ? 'sStop' : 'sThr');
    }
    order.forEach(g => g.userData.y = g.position.y);
    const tagp = V(0, 0, 0);
    function render() { if (ready) { z += (tz - z) * .18; look.lerp(aim, .16); if (ty !== null) { yaw += (ty - yaw) * .16; pit += (tp - pit) * .16; if (Math.abs(ty - yaw) < .003) ty = tp = null; } } place(dist / z); R.render(sc, cam); const w = stage.clientWidth, h = stage.clientHeight; 
      const bx = labels.map(l => { tagp.copy(l.p).project(cam); const hw = l.e.offsetWidth / 2 + 2, hh = l.e.offsetHeight / 2 + 1, free = z > 1.05, x = (tagp.x + 1) / 2 * w; return { l, hw, hh, free, on: l.g.scale.x > .9 && tagp.z < 1, x: free ? x : Math.max(hw, Math.min(w - hw, x)), y: (1 - tagp.y) / 2 * h }; });
      // names never cover each other: two that touch move apart by the shorter way
      for (let n = 0; n < 14; n++) { let hit = 0; for (let i = 0; i < bx.length; i++) for (let j = i + 1; j < bx.length; j++) { const a = bx[i], b = bx[j]; if (!a.on || !b.on) continue; const ox = a.hw + b.hw - Math.abs(a.x - b.x), oy = a.hh + b.hh - Math.abs(a.y - b.y); if (ox <= .5 || oy <= .5) continue; hit = 1;
        if (ox < oy * 1.3) { const d = (a.x < b.x ? ox : -ox) / 2; a.x -= d; b.x += d; } else { const d = (a.y < b.y ? oy : -oy) / 2; a.y -= d; b.y += d; }
        if (!a.free) { a.x = Math.max(a.hw, Math.min(w - a.hw, a.x)); b.x = Math.max(b.hw, Math.min(w - b.hw, b.x)); } } if (!hit) break; }
      // names stay inside the picture and clear of the buttons in its corners
      bx.forEach(q => { if (!q.on || q.x < 0 || q.x > w || q.y < 0 || q.y > h) return; q.y = Math.max(q.hh + 2, Math.min(h - q.hh - 4, q.y)); if (q.y - q.hh < 226 && q.x + q.hw > w - 60) q.x = w - 60 - q.hw; if (q.y - q.hh < 60 && q.x - q.hw < 215) q.y = 60 + q.hh; });
      bx.forEach(q => { q.l.e.style.transform = `translate(${q.x}px,${q.y}px) translate(-50%,-50%)`; q.l.e.style.visibility = q.on ? 'visible' : 'hidden'; }); if (cs === 2) hand.style.transform = labels.find(l => l.id === 'ctl').e.style.transform + ' translate(26px,24px)'; }
    function frame(n) { raf = requestAnimationFrame(frame); n /= 1000; if (!t0) { t0 = last = n; } const dt = Math.min(.05, n - last); last = n; step(dt, n - t0); render(); }
    fit(); if (!o.manual) raf = requestAnimationFrame(frame);
    live = { S, step, render, tap, hold, select, view: (y, p, q) => { yaw = y; pit = p; z = tz = q; }, get cam() { return { yaw, pit, z, tz, sel, x: aim.x, y: aim.z }; }, kill() { cancelAnimationFrame(raf); document.removeEventListener('fullscreenchange', fsc); removeEventListener('keydown', esc); document.documentElement.style.overflow = ''; ro.disconnect(); release(); ['pointerup', 'pointercancel', 'blur'].forEach(k => removeEventListener(k, release)); try { ac && ac.close(); } catch (e) { } sc.traverse(q => { q.geometry && q.geometry.dispose(); }); R.dispose(); R.forceContextLoss && R.forceContextLoss(); } };
    return live;
  }
  function stop() { if (live) { live.kill(); live = null; } }
  // the turning motor on the home screen; the photo stays if 3D cannot run
  function motor(el, o) {
    stop(); let R; const cv = document.createElement('canvas');
    try { R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); } catch (e) { return; }
    const H = Math.PI / 2, sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(28, 1, .1, 40), M = new THREE.Group(); R.outputEncoding = THREE.sRGBEncoding; R.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); sc.add(M);
    sc.add(new THREE.HemisphereLight(0xffffff, 0x8fa0b5, .8)); const sun = new THREE.DirectionalLight(0xffffff, .95); sun.position.set(-3, 5, 6); sc.add(sun);
    const mt = (c, r = .45, m = .15) => new THREE.MeshStandardMaterial({ color: new THREE.Color(c).convertSRGBToLinear(), roughness: r, metalness: m });
    const alu = mt(0xcfd4d9, .36, .3), dk = mt(0x202329, .5), st = mt(0xaeb5bd, .3, .4), bl = mt(0x1787dc), add = (g, m, x, y, z, p = M, a = 0, b = 0, c = 0) => { const q = new THREE.Mesh(g, m); q.position.set(x, y, z); q.rotation.set(a, b, c); p.add(q); return q; };
    const cy = (r, h, m, z, p = M, n = 40, y = 0, x = 0) => add(new THREE.CylinderGeometry(r, r, h, n), m, x, y, z, p, H), bx = (w, h, d, m, x, y, z, p = M, c = 0) => add(new THREE.BoxGeometry(w, h, d), m, x, y, z, p, 0, 0, c);
    cy(.92, 1.9, alu, 0); for (let i = 0; i < 34; i++) { const a = i / 34 * Math.PI * 2; if (Math.abs(a - H) > .5) bx(.05, .14, 1.9, alu, Math.cos(a) * .97, Math.sin(a) * .97, 0, M, a - H); }
    cy(1.07, .16, alu, 1); cy(1, .55, dk, -1.2); cy(.6, .1, st, 1.12); cy(.34, .1, dk, 1.16); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + .5; cy(.065, .07, st, 1.1, M, 12, Math.sin(a) * .84, Math.cos(a) * .84); }
    for (let i = 0; i < 4; i++) { const a = i * H + H / 2; bx(.3, .3, .16, alu, Math.cos(a) * 1.08, Math.sin(a) * 1.08, 1, M, a); }
    bx(1.25, .42, 1.25, bl, 0, 1.12, .1); [-.5, .5].forEach(x => [-.4, .55].forEach(z => add(new THREE.CylinderGeometry(.055, .055, .04, 12), st, x, 1.35, z)));
    const S = new THREE.Group(); S.position.z = 1.2; M.add(S); cy(.17, .75, st, .3, S); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; bx(.055, .055, .75, st, Math.cos(a) * .175, Math.sin(a) * .175, .3, S, a); } bx(.09, .3, .02, mt(0xff5b1f), 0, .06, .685, S);
    [0xf7c600, 0x149447, 0x1565d8, 0x7a4319, 0x8d949e, 0xffffff].forEach((c, i) => { const k = i * .16, V = (x, y, z) => new THREE.Vector3(x, y, z), q = new THREE.CatmullRomCurve3([V(-.55, 1.12, .55 - k), V(-.9, 1.12, .57 - k), V(-1.32, .55, .62 - k), V(-1.38, -.35, .6 - k), V(-1.2, -1.02, .72 - k), V(-.85, -1.28, 1.0 - k)]); add(new THREE.TubeGeometry(q, 40, .06, 8), mt(c), 0, 0, 0); });
    const fit = () => { const w = el.clientWidth, h = el.clientHeight; if (!w) return; R.setSize(w, h, false); cam.aspect = w / h; cam.position.set(0, 1.45, Math.max(6.7, 7.1 / cam.aspect)); cam.lookAt(0, .03, 0); cam.updateProjectionMatrix(); };
    const calm = matchMedia('(prefers-reduced-motion:reduce)').matches; let raf = 0, last = 0, yaw = -.55, drag = null, idle = 0, seen = true; M.rotation.order = 'YXZ';
    const ro = new ResizeObserver(fit), io = new IntersectionObserver(e => { seen = e[0].isIntersecting; });
    cv.addEventListener('pointerdown', e => { drag = e.clientX; cv.setPointerCapture(e.pointerId); }); cv.addEventListener('pointermove', e => { if (drag !== null) { yaw += (e.clientX - drag) * .012; drag = e.clientX; idle = 0; } }); const off = () => { drag = null; }; cv.addEventListener('pointerup', off); cv.addEventListener('pointercancel', off);
    const draw = n => { raf = requestAnimationFrame(draw); const dt = Math.min(.05, (n - last) / 1000); last = n; if (!seen || document.hidden) return; idle += dt; if (!calm && drag === null && idle > .4) yaw += dt * .45; if (!calm) S.rotation.z -= dt * (o.run ? 14 : 3.2); M.rotation.y = yaw; R.render(sc, cam); };
    el.replaceChildren(cv); fit(); ro.observe(el); io.observe(el); M.rotation.y = yaw; R.render(sc, cam); raf = requestAnimationFrame(draw);
    live = { kill() { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); sc.traverse(q => q.geometry && q.geometry.dispose()); R.dispose(); R.forceContextLoss && R.forceContextLoss(); } };
  }
  return { start, stop, motor, links: LK, colours: COL, names: L };
})();
