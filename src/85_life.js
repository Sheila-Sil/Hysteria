
/* ============================== life: bonds, the talk menu, hangouts, company, phone, radio, side jobs, secrets ============================== */
PAIR_INIT['lisbeth-tyler'] = 'strangers';
HANGOUT_SPOTS.diner.out = [-147.4, 159.9]; HANGOUT_SPOTS.diner.themOut = [-145.8, 159.9]; HANGOUT_SPOTS.bleachers.out = [72.6, 61.8]; HANGOUT_SPOTS.bleachers.themOut = [73.8, 61.8];
HANGOUT_SPOTS.dock.me[1] = -205.5; HANGOUT_SPOTS.dock.them[1] = -206.6;
PAIR_TEXT['lisbeth-tyler'] = { strangers: 'Barely know each other', crush: 'Something starting', dating: 'Together. Everybody saw it coming.' };
PAIR_NAMES['lisbeth-tyler'] = ['Lisbeth', 'Tyler'];
// each pair can be nudged one step up or down this ladder
const PAIR_STEPS = { 'anya-steven': ['over', 'strained', 'together', 'honest'], 'anya-elise': ['over', 'secret', 'close', 'open'], 'anya-lisbeth': ['broken', 'pact'], 'steven-tyler': ['fight', 'brothers'], 'bailey-brit': ['split', 'twins'], 'lisbeth-tyler': ['strangers', 'crush', 'dating'] };
const PAIR_BARKS = {
  'anya-elise': { close: [['elise', 'Stop smiling at me. People will notice.'], ['anya', "Sit closer. No, I don't care who's looking."]], open: [['anya', 'Hold my hand. Right here. Let them look.'], ['elise', "We're the talk of St. Mark's. Again."]] },
  'anya-steven': { strained: [['steven', 'Can we just talk? Five minutes.'], ['anya', 'Not now, Steven.']], honest: [['steven', "Whatever it is, we'll figure it out."], ['anya', "You're too good for me. You know that?"]] },
  'lisbeth-tyler': { crush: [['tyler', 'So the fries offer stands. Forever. Just so you know.'], ['lisbeth', 'You talk a lot when you’re nervous.']], dating: [['lisbeth', 'You have ketchup on your face. No. Other side.'], ['tyler', 'My girlfriend is from West Virginia. Ask me anything about it.']] },
  'steven-tyler': { fight: [['tyler', 'Whatever, man.'], ['steven', "Fine. Don't talk to me."]] },
  'bailey-brit': { split: [['bailey', 'Are you even listening to me?'], ['brit', 'Leave me alone, Bailey.']] }
};
const WING = {
  'anya-elise': { anya: "Elise? Elise is... Elise. Why are you asking me that with your face?", elise: 'Whatever you think you know, keep it in your pocket. Please.' },
  'anya-steven': { anya: "Steven's fine. We're fine. Everything is fine.", steven: 'I just want her to talk to me. Is that so much?' },
  'lisbeth-tyler': { lisbeth: "Tyler? He's... nice. Very loud. But nice.", tyler: "Lisbeth? Don't. I'm gonna say something dumb." },
  'steven-tyler': { steven: 'Ty and me? We’re good. Mostly.', tyler: "Steve's my brother. Even when he's being a jerk." },
  'bailey-brit': { bailey: "She won't talk to me. Twin telepathy's broken.", brit: "Bailey thinks I'm crazy. Maybe she's right." },
  'anya-lisbeth': { anya: 'Lisbeth knows what she has to say. That’s all we are.', lisbeth: "Anya's... I don't know what we are. Co-conspirators?" }
};
const BOND_START = {
  anya: { elise: 22, steven: 20, lisbeth: 10, tyler: 8, maddie: 10, bailey: 8, brit: 8, coach: 12 },
  elise: { anya: 25, steven: 8, maddie: 12, theresa: 6 },
  lisbeth: { anya: 6, leo: 24, catherine: 20, tyler: 4 },
  steven: { anya: 20, tyler: 30, elise: 8, michael: 4 },
  custom: { ruth: 15 }
};
const SOCIAL = new Set(['anya', 'elise', 'steven', 'lisbeth', 'tyler', 'maddie', 'bailey', 'brit', 'ruth', 'leo']);
const GREET = [["What.", '...', 'Oh. It’s you.'], ['Hey.', 'Oh. Hi.', 'Hey, {name}.', 'Yeah?'], ['Hey, you.', '{name}! Hi.', 'There you are.', 'Hi. What’s up?'], ['Hi. ...Hi.', "I was hoping I'd run into you.", 'There you are. Finally.']];
const MY_FLIRT = ['You look good today. Like, actually good.', 'Is it weird that I look for you in the hallway?', "You have a really good laugh. I'm trying to earn it.", 'Sit with me sometime?', "I keep thinking of reasons to talk to you. This is one."];
const REBUFF = ['Okay, that was a lot.', 'Is this a bit? Are you doing a bit?', 'Not today, {name}.', "Ha. No. But points for trying."];
const JEALOUS = { anya: { elise: [['steven', 'anya-steven']], steven: [['elise', 'anya-elise']] }, elise: { anya: [['steven', 'anya-steven']] }, steven: { lisbeth: [['anya', 'anya-steven']] }, lisbeth: { steven: [['anya', 'anya-steven']] }, custom: { anya: [['steven', 'anya-steven'], ['elise', 'anya-elise']], steven: [['anya', 'anya-steven']], elise: [['anya', 'anya-elise']], lisbeth: [['tyler', 'lisbeth-tyler']] } };
const WEEKDAY = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

/* ---------- side jobs: small missions people ask you for between chapters ---------- */
const LEADS = [
  { id: 'stringer', giver: 'ruth', title: 'Stringer', blurb: 'Ruth needs footage for the Herald: three places everybody is avoiding.',
    ask: [['ruth', "I need B-roll. The memorial, the boathouse, the water tower. Everyone's avoiding them, which is exactly why."]],
    obj: () => [{ type: 'photo', targets: [{ x: 0, y: 1.4, z: -51.4, label: 'the memorial' }, { x: 42, y: 2.6, z: -206, label: 'the boathouse' }, { x: 150, y: 14, z: -40, label: 'the water tower' }], text: 'Film the memorial, the boathouse and the water tower (C)' },
      { type: 'talk', npc: 'ruth', text: 'Bring the tape to Ruth', dlg: [['ruth', 'This is... actually good. The boathouse shot is creepy. Why is there a light on?'], ['me', 'There was a light on?'], ['ruth', 'Frame two-twelve. In the window. Somebody was in there.']] }],
    reward: { bond: { ruth: 12 } } },
  { id: 'nightshift', giver: 'dale', title: 'Night Shift', blurb: "Dale wants a hot meal taken to the Franklins. Nobody else will knock.",
    ask: [['dale', "Those people haven't eaten a real meal since Halloween. I can't leave the grill. Take this to them? Knock. Don't just leave it on the step."]],
    obj: () => [{ type: 'talk', npc: 'michael', text: "Take Dale's food to the Franklins on Maple Row", dlg: [['michael', 'Dale sent you? ...Of course he did.'], ['michael', "Grace loves his pancakes. She'd order them at nine at night just to annoy the waitress."], { choice: [{ t: 'She sounds like a lot of fun.', bond: { theresa: 4, michael: 6 }, then: [['michael', 'She is. Is. Thank you for saying it like that.']] }, { t: "I'm sorry. Here.", bond: { michael: 3 } }] }] }],
    reward: { bond: { dale: 10, michael: 4 } } },
  { id: 'cups', giver: 'tyler', title: 'Red Cups', minA: 5, blurb: "Somebody threw a party by the student lot with Tyler's cups. Every cup has his name on it.",
    ask: [['tyler', "Okay, emergency. People took my cups and had a party by the lot. There are cups everywhere, and every single one says SANTOS on it because I'm an idiot. I cannot be near a party right now. Legally. Spiritually."]],
    obj: () => [{ type: 'collect', style: 'cup', items: [[-30, 52], [-12, 58], [-22, 76], [-56, 86], [-8, 42], [-50, 48]], label: 'Grab the red cup', text: 'Collect the SANTOS cups around the student lot' },
      { type: 'talk', npc: 'tyler', text: "Tell Tyler it's handled", dlg: [['tyler', 'You are a saint. A literal saint. I would name a child after you.'], ['tyler', "Also, I found Steven's phone in my truck. Eleven calls to Anya, Halloween night. He must've woken up. She never picked up."]] }],
    reward: { bond: { tyler: 12 }, flag: 'stevenCalls' } },
  { id: 'sprint', giver: 'bailey', title: 'Twin Sprint', blurb: "The twins have a bet about who's faster. Beat them both and they stop fighting about it.",
    ask: [['bailey', "Brit ran the ladder in thirty-two. I ran it in thirty-one. She says I cheated. Beat us both and we'll drop it."]],
    obj: () => [{ type: 'course', points: [[34, 68], [48, 98], [64, 70], [80, 100], [96, 70], [108, 92]], time: 32, reset: [30, 64, 0], text: 'Beat the twins: hit every cone' },
      { type: 'talk', npc: 'bailey', text: 'Rub it in to Bailey', dlg: [['bailey', 'No WAY.'], ['brit', 'Ha! You lost!'], ['bailey', 'So did you, genius.'], ['narr', 'They are laughing. Both of them. For the first time since Halloween.']] }],
    reward: { bond: { bailey: 10, brit: 10 }, pair: { 'bailey-brit': 'twins' } } },
  { id: 'reps', giver: 'coach', title: 'Extra Reps', roles: ['anya', 'elise', 'lisbeth'], blurb: 'Coach wants one more clean run of the routine before regionals.',
    ask: [['coach', 'You want to help? Gym. One more run. Clean this time.']],
    obj: () => [{ type: 'goto', place: { x: 61, z: 0, r: 3 }, text: 'Go to the gym floor' }, { type: 'rhythm', diff: 2, text: 'Run the routine for Coach' },
      { type: 'talk', npc: 'coach', text: 'Check in with Coach', dlg: [['coach', 'That. Do that at regionals.'], ['coach', 'Grace always nailed the turn on eight. You nailed it on eight. I needed to see someone nail it on eight.']] }],
    reward: { bond: { coach: 12 } } },
  { id: 'confess', giver: 'father', title: 'Confession', blurb: 'Father Franklin leaves the confessional open late. For anyone.',
    ask: [['father', "The confessional is open tonight. I won't ask who's on the other side of the screen. I never do."]],
    obj: () => [{ type: 'interact', place: () => ({ x: PLACES.confession.x, z: PLACES.confession.z, r: 2 }), label: 'Kneel', text: 'Go to the confessional in the chapel', dlg: [['narr', 'The wood creaks. Behind the screen, someone breathes.'], ['father', 'Whenever you are ready.'], { choice: [
      { t: 'Tell him everything about Halloween.', flag: 'confessed', bond: { father: 12 }, then: [['narr', 'You say all of it. The candles. The pills. The sound her heels made on the stone.'], ['father', '...Thank you.'], ['father', "I can't repeat what's said here. But I can pray you'll say it somewhere else, too."]] },
      { t: "Tell him you're scared.", bond: { father: 6 }, then: [['father', 'Fear is honest. Start there.']] },
      { t: 'Say nothing. Leave.', bond: { father: -2 }, then: [['narr', 'You leave before he can say your name.']] }] }] }],
    reward: {} },
  { id: 'bracelet', giver: 'theresa', title: "Grace's Bracelet", minA: 5, blurb: 'Theresa wants the charm bracelet Grace wore on Halloween. Nobody ever found it.',
    ask: [['theresa', "She had a charm bracelet. A lion, a music note, a little cross. Her shoes were by the bed. Her jacket was on the chair. No bracelet."], ['theresa', "People say there's a place in the woods. I can't make myself go there."]],
    obj: () => [{ type: 'collect', style: 'bracelet', items: [[-36.2, -168.4]], label: 'Pick up the bracelet', text: "Find the bracelet at the Devil's House" },
      { type: 'talk', npc: 'theresa', text: 'Bring the bracelet to Mrs. Franklin', dlg: [['theresa', 'Oh.'], ['theresa', 'Oh, baby.'], ['narr', 'She holds it so hard her knuckles go pale. The little lion is bent flat, like someone stepped on it.'], ['theresa', 'Thank you. Whatever you did that night. Thank you for this.']] }],
    reward: { bond: { theresa: 15, michael: 8 } } },
  { id: 'ghosthunt', giver: 'leo', title: 'Ghost Hunter', minA: 5, blurb: 'Leo wants proof. The girl at the trailhead, on tape.',
    ask: [['leo', "I need proof. Real proof. She stands at the trail behind the school. Film her. Then they'll have to believe me."]],
    obj: () => [{ type: 'photo', anomalies: true, hunt: true, targets: [{ x: 1, y: 1.3, z: -70.5, label: 'the girl at the trailhead' }], text: 'Film the trailhead through the camcorder (C)' },
      { type: 'talk', npc: 'leo', text: 'Show Leo the tape', dlg: [['leo', 'Play it again. ...Again.'], ['leo', "That's her. That's the girl. She's not scary. She looks... lost."], { choice: [{ t: 'She is lost, I think.', bond: { leo: 8 }, then: [['leo', "Then somebody has to help her find the way. That's what I should have done."]] }, { t: "It's probably a smudge on the lens.", bond: { leo: -4 }, then: [['leo', "Smudges don't blink."]] }] }] }],
    reward: { bond: { leo: 10, lisbeth: 3 } } },
  { id: 'keys', giver: 'pruitt', title: 'Keys', noGuard: true, blurb: 'Mr. Pruitt lost his key ring on campus. All three keys, somehow.',
    ask: [['pruitt', 'Twenty-two years, never lost a key. Tonight I lost three. Master, chapel, boathouse. If the board hears about this...']],
    obj: () => [{ type: 'collect', style: 'key', items: [[14, -30], [-48, -9], [44, 30]], label: 'Pick up the key', text: "Find Mr. Pruitt's three keys on campus" },
      { type: 'talk', npc: 'pruitt', text: 'Return the keys to Mr. Pruitt', dlg: [['pruitt', "Well. I'll be."], ['pruitt', "Tell you what. After ten, I see you, I didn't see you. Once or twice."], ['narr', 'The boathouse key has a tag. Someone wrote HALLOWEEN on it in marker, then scribbled it out.']] }],
    reward: { bond: { pruitt: 15 }, perk: 'pruitt' } },
  { id: 'mixtape', giver: 'maddie', title: 'Mixtape', blurb: "Maddie lost the regionals CD. The only copy with Grace's song on it.",
    ask: [['maddie', "I lost the CD. THE CD. It's at Dale's or the gas station. I was at both. I was crying at both. Please."]],
    obj: () => [{ type: 'collect', style: 'cd', items: [[-146.6, 159.6], [-109, 174.2]], label: 'Check the CD case', text: "Check Dale's and the gas station for Maddie's CD" },
      { type: 'talk', npc: 'maddie', text: 'Give Maddie the CD', dlg: [['maddie', "That's it. That's it! Track six. Grace's song."], ['maddie', 'The other one? "Now That\'s What I Call Music 9"? Not mine. Keep it. It\'s a crime against music anyway.']] }],
    reward: { bond: { maddie: 12 } } }
];

/* ---------- secrets: no markers, no hints. You find them or you don't ---------- */
const SECRETS = [
  { id: 'carving', x: 46.6, z: -205.4, r: 1.6, title: 'A + E', label: 'Look at the scratches on the wall', steps: [['narr', 'Scratched into the boathouse wall, low, where you would only see it sitting on the deck: A + E. And a date. 06.03.04.'], ['narr', 'Under it, newer, in a different hand: SHE KNOWS.']] },
  { id: 'vhs', x: 40.6, z: -202.95, r: 1.7, prop: 'tape', title: 'Tape #3', label: 'Pick up the VHS tape', fx: 'vision', steps: [['narr', 'A VHS tape on the workbench. A label, in a careful hand: SERVICE, AUG. \'03. COPY.'], ['narr', 'There is no tape deck here. You can hear it anyway: a drum kit, forty people singing, something dry rattling in a box.'], ['narr', 'Then a man’s voice, very close and very kind: "Take it, baby. Believe."']] },
  { id: 'booth', x: -156.6, z: 159.6, r: 1.6, hours: [2, 4], title: 'Table for one', label: 'Look at the reserved booth', fx: 'ghost', steps: [['narr', 'The reserved booth. A plate of fries in front of the RESERVED card, still steaming.'], ['narr', 'Dale went home at two. The grill is cold. Nobody ordered these.']] },
  { id: 'tower', x: 145.4, z: -35.4, r: 1.7, title: 'GF + ?', label: 'Read the graffiti on the leg', steps: [['narr', 'Spray paint on the tower leg, older than the rest: GF + ? 4EVER.'], ['narr', 'Somebody has written LEO over the question mark in Sharpie. Then somebody has crossed it out, hard enough to scratch the paint.']] },
  { id: 'locker', x: -30, z: -35, r: 1.4, title: 'Locker 113', label: 'Open locker 113', steps: [['narr', 'Locker 113 is not locked. It has not been locked since Halloween. FRANKLIN, G.'], ['narr', 'Inside: a Polaroid of the whole team, Grace in the middle. Someone has scratched one face out with a key.'], ['narr', 'You look for a long time before you are sure whose.']] },
  { id: 'hymnal', x: -61, z: .6, r: 1.4, title: 'Psalm 23', label: 'Open the hymnal', steps: [['narr', 'A hymnal left open on the pew, folded back to Psalm 23. Yea, though I walk through the valley...'], ['narr', 'In the margin, in pencil, round handwriting: "I only wanted the jacket. —L"']] },
  { id: 'lotto', x: -108, z: 174.5, r: 1.4, prop: 'ticket', title: 'Scratch-off', label: 'Pick up the scratch-off', steps: [['narr', 'A scratch-off ticket on the floor of the gas station. Someone scratched every box. No winner.'], ['narr', 'The numbers: 10 31 04 11 52. Halloween. 11:52 PM.'], ['narr', "You don't know what happened at 11:52. You have a feeling that somebody does, to the minute."]] },
  { id: 'mirror', x: 77, z: 6, r: 1.8, hours: [21, 5], title: 'Reflection', label: 'Look in the mirror', fx: 'mirror', steps: [['narr', 'The gym mirror. Your reflection, the empty floor, the exit sign.'], ['narr', 'And behind your reflection, at the far end of the gym, a girl in a white dress, practising the turn on eight.'], ['narr', 'You turn around. Empty floor. Exit sign.']] },
  { id: 'dock', x: 61.5, z: -206, r: 2, hours: [23.5, .5], title: 'Midnight', label: 'Look out at the water', fx: 'ghost', steps: [['narr', 'Midnight. The lake is flat as glass.'], ['narr', 'Something is standing on the water at the far end of the dock light. Not in it. On it.'], ['narr', 'It is gone before you can decide what it was.']] },
  { id: 'stall', x: -158.2, z: 164.2, r: 1.4, title: 'Stall writing', label: 'Read the bathroom wall', steps: [['narr', 'The diner restroom. Decades of Sharpie. DALE\'S FRIES CURE GRIEF. LIONS \'98. K+M.'], ['narr', 'And, fresh, in eyeliner: WHO PUT HER TO BED?']] },
  { id: 'walkie', x: -266.2, z: 128.4, r: 1.5, prop: 'walkie', title: 'Channel nine', label: "Pick up Leo's walkie-talkie", fx: 'whisper', steps: [['narr', "Leo's walkie on the porch rail, set to channel nine. Static."], ['narr', 'Then, very faint: "...is anyone there? ...it\'s so cold. Over."'], { choice: [{ t: 'Press the button. "Who is this?"', then: [['narr', 'Static. Then the channel goes completely silent, like someone holding their breath.']] }, { t: 'Put it down.', then: [['narr', 'You put it down. It crackles once, like a sigh.']] }] }] },
  { id: 'mailbox', x: -209, z: 153.6, r: 1.5, title: 'Get well soon', label: "Look in the Franklins' mailbox", steps: [['narr', "The Franklins' mailbox is stuffed with cards. GET WELL. PRAYING FOR YOU. One envelope has no stamp."], ['narr', 'Inside, a single line, no signature: "I thought you were dead."']] }
];

/* ============================== the system ============================== */
const Life = {
  comp: null, meet: null, phoneOpen: false, ph: { view: 'home', sel: 0, stack: [], item: null }, radio: { i: -1, end: 0, talkT: 0 },
  barkT: 4, banterT: 10, textT: 140, leadT: 3, bumpT: 0, crashT: 0, lastHour: null, cool: {}, props: null, sub: null, bark: null, wantGhost: false,

  /* ---------- state ---------- */
  reset(role) {
    Game.bond = {}; for (const [k, v] of Object.entries(BOND_START[role] || {})) Game.bond[k] = { a: v, r: 0 };
    Game.pairs = { ...PAIR_INIT }; Game.topics = {}; Game.leads = {}; Game.leadSeen = {}; Game.inbox = []; Game.day = 1; Game.day0 = 1; Game.roam = false; Game.moments = {}; Game.hangs = {}; Game.wing = {}; Game.side = null;
    this.dismiss(false); this.meet = null;
  },
  data() { return { bond: Game.bond, pairs: Game.pairs, topics: Game.topics, leads: Game.leads, leadSeen: Game.leadSeen, inbox: Game.inbox.slice(0, 30), day: Game.day, day0: Game.day0, moments: Game.moments, hangs: Game.hangs, wing: Game.wing }; },
  load(d, role) {
    this.reset(role); if (!d) return;
    Object.assign(Game, { bond: d.bond || Game.bond, pairs: { ...PAIR_INIT, ...(d.pairs || {}) }, topics: d.topics || {}, leads: d.leads || {}, leadSeen: d.leadSeen || {}, inbox: d.inbox || [], day: d.day || 1, day0: d.day0 || d.day || 1, moments: d.moments || {}, hangs: d.hangs || {}, wing: d.wing || {} });
  },
  b(id) { if (!Game.bond) Game.bond = {}; return Game.bond[id] || (Game.bond[id] = { a: 0, r: 0 }); },
  nm(id) { return id === Game.role ? 'You' : NPCS[id]?.name || CAST[id]?.name || id; },
  bond(id, d, quiet = false) {
    if (!d || id === Game.role || id === 'lions') return; const b = this.b(id); const was = b.a; b.a = clamp(b.a + d, -50, 100);
    if (!quiet && Math.abs(d) >= 5) toast(d > 0 ? `${this.nm(id)} will remember that.` : `${this.nm(id)} won't forget that.`, 'rel');
    if (was < 10 && b.a >= 10 && LEADS.some(l => l.giver === id)) this.leadT = 1;
  },
  romance(id, d) {
    if (!d || !this.canRomance(id)) return; const b = this.b(id); const was = b.r; b.r = clamp(b.r + d, 0, 100);
    if (was < 40 && b.r >= 40) setTimeout(() => this.text(id, "can't stop thinking about today"), 22000);
    if (was < 70 && b.r >= 70) setTimeout(() => this.text(id, 'come find me tonight. somewhere nobody looks'), 30000);
  },
  tieBond(k, d) { this.bond(k, d * 4, true); },
  canRomance(id) { return !!PEOPLE[id]?.romance?.includes(Game.role); },
  pairKey(a, b) { const k1 = `${a}-${b}`, k2 = `${b}-${a}`; return Game.pairs[k1] != null ? k1 : Game.pairs[k2] != null ? k2 : null; },
  setPair(k, v, quiet = false) {
    if (!Game.pairs || Game.pairs[k] === v || !PAIR_TEXT[k]?.[v]) return; Game.pairs[k] = v;
    const [a, b] = k.split('-'); const who = a === Game.role ? `You & ${this.nm(b)}` : b === Game.role ? `You & ${this.nm(a)}` : `${this.nm(a)} & ${this.nm(b)}`;
    if (!quiet) toast(`${who} · ${PAIR_TEXT[k][v]}`, 'rel');
    if (k === 'anya-elise' && v === 'open' && ['together', 'honest', 'strained'].includes(Game.pairs['anya-steven'])) { setTimeout(() => { this.setPair('anya-steven', 'over'); if (Game.role !== 'steven') this.text('steven', 'so. anya and elise. everybody knew but me huh'); }, 9000); }
  },
  stepPair(k, dir) { const st = PAIR_STEPS[k]; if (!st) return; const i = st.indexOf(Game.pairs[k]); const j = clamp((i < 0 ? 1 : i) + dir, 0, st.length - 1); this.setPair(k, st[j]); },
  choice(o) {
    if (o.bond) for (const [k, d] of Object.entries(o.bond)) this.bond(k, d);
    if (o.romance) for (const [k, d] of Object.entries(o.romance)) this.romance(k, d);
    if (o.pair) for (const [k, v] of Object.entries(o.pair)) this.setPair(k, v);
  },
  // turn {them} placeholders and bare numbers into this person
  norm(steps, id) {
    const nm = NPCS[id]?.name || id;
    return steps.map(st => {
      if (Array.isArray(st)) return [st[0] === '{them}' ? id : st[0], st[1].replace(/\{them\}/g, nm)];
      if (st.choice) return { choice: st.choice.map(o => ({ ...o, t: o.t.replace(/\{them\}/g, nm), bond: typeof o.bond === 'number' ? { [id]: o.bond } : o.bond, romance: typeof o.romance === 'number' ? { [id]: o.romance } : o.romance, then: o.then ? this.norm(o.then, id) : null })) };
      return st;
    });
  },
  freeTime() { return Game.free && !Game.side && Game.state === 'play'; },

  /* ---------- the talk menu ---------- */
  async menu(npc) {
    const id = npc.id, b = this.b(id), role = Game.role;
    if (!PEOPLE[id] && !SOCIAL.has(id)) { // students: a line, and they get to know you a little
      const r = await runDialogue(chatterFor(npc), npc); this.coolBond(id, 1, 60); return r;
    }
    b.met = true;
    const tier = b.a < 0 ? 0 : b.r >= 40 ? 3 : b.a >= 15 ? 2 : 1;
    const greet = [id, pick(GREET[tier])];
    const opts = [];
    const topics = (TOPICS[id] || []).filter(t => !Game.topics[t.id] && b.a >= t.a && (!t.roles || t.roles.includes(role)));
    for (const t of topics.slice(0, 2)) opts.push({ t: t.label, topic: true, fn: () => this.topic(npc, t) });
    if (this.freeTime()) { const ld = this.leadFor(id); if (ld) opts.push({ t: `Ask about the favor · <i>${ld.title}</i>`, fn: () => this.offerLead(npc, ld) }); }
    opts.push({ t: 'Small talk', fn: () => this.small(npc) });
    if (this.canRomance(id) && b.a >= 6) opts.push({ t: 'Flirt', fn: () => this.flirt(npc) });
    if (this.freeTime() && SOCIAL.has(id)) {
      const wk = this.wingFor(id); if (wk) opts.push({ t: `What's going on with you and ${this.nm(wk[1])}?`, fn: () => this.wing(npc, wk[0], wk[1]) });
      if (this.comp === npc) opts.push({ t: 'You can head home. Thanks for walking with me.', fn: () => { this.dismiss(true); } });
      else if (b.a >= 8) opts.push({ t: 'Walk with me', fn: () => this.follow(npc) });
      if (b.a >= 12) opts.push({ t: 'Hang out', fn: () => this.hangMenu(npc) });
    }
    opts.push({ t: 'Leave', fn: null });
    while (opts.length > 8) opts.splice(opts.findIndex(o => o.topic) >= 0 ? opts.findIndex(o => o.topic) : 0, 1);
    const r = await runDialogue([greet, { choice: opts }], npc);
    if (r.pick?.fn) await r.pick.fn();
  },
  coolBond(id, d, s) { const now = performance.now() / 1000; if ((this.cool[id] || 0) < now) { this.cool[id] = now + s; this.bond(id, d, true); } },
  async small(npc) { await runDialogue(chatterFor(npc), npc); this.coolBond(npc.id, 2, 90); },
  async topic(npc, t) {
    Game.topics[t.id] = true;
    await runDialogue(this.norm([...t.lines, { choice: t.choice }], npc.id), npc); this.bond(npc.id, 2, true); Missions.save();
  },
  async flirt(npc) {
    const id = npc.id, b = this.b(id); const now = performance.now() / 1000;
    const me = ['me', pick(MY_FLIRT)];
    if (b.a < 14 && Math.random() < .45) { await runDialogue([me, [id, pick(REBUFF)]], npc); this.bond(id, -1, true); return; }
    if ((this.cool['f' + id] || 0) > now) { await runDialogue([me, [id, 'You literally just did that. ...It still worked a little.']], npc); return; }
    this.cool['f' + id] = now + 35;
    const tier = b.r < 25 ? 0 : b.r < 55 ? 1 : 2;
    await runDialogue([me, [id, pick(FLIRT[id]?.[tier] || FLIRT.anya[0])]], npc);
    this.romance(id, 5); this.bond(id, 1, true);
    for (const [w, pk] of (JEALOUS[Game.role]?.[id] || [])) {
      const n = NPCS[w]; if (!n || !n.visible || w === Game.role) continue;
      if (Math.hypot(n.pos.x - Player.pos.x, n.pos.z - Player.pos.z) < 22) { this.bond(w, -5, true); toast(`${n.name} saw that.`, 'rel'); this.barkAt(n, pick(["Wow. Okay.", 'Seriously?', "Don't mind me."])); const st = PAIR_STEPS[pk]; if (st && Game.pairs[pk] && st.indexOf(Game.pairs[pk]) > 1) this.stepPair(pk, -1); }
    }
  },
  wingFor(id) {
    for (const k of Object.keys(PAIR_STEPS)) {
      const [a, c] = k.split('-'); if (a !== id && c !== id) continue; const other = a === id ? c : a;
      if (a === Game.role || c === Game.role || (Game.wing[k] || 0) >= Game.day || this.b(id).a < 10) continue;
      return [k, other];
    }
    return null;
  },
  async wing(npc, k, other) {
    Game.wing[k] = Game.day; const id = npc.id; const on = this.nm(other);
    const r = await runDialogue([['me', `So. You and ${on}.`], [id, WING[k]?.[id] || 'What about us?'], { choice: [{ t: `Push: "Talk to ${on}. Tonight. Stop waiting."`, go: 1 }, { t: `Doubt: "Maybe ${on} isn't worth it. Just saying."`, go: -1 }, { t: 'Drop it.', go: 0 }] }], npc);
    const go = r.pick?.go || 0; if (!go) return;
    await runDialogue([[id, go > 0 ? pick(["...Maybe you're right.", 'Okay. Okay. Tonight.', "Don't tell anyone I listened to you."]) : pick(['Yeah. Maybe.', '...I hadn’t thought about it like that.', "Why would you say that? ...No, you're probably right."])]], npc);
    this.stepPair(k, go); if (go < 0) this.bond(other, -2, true);
  },

  /* ---------- side jobs ---------- */
  leadFor(id) { return LEADS.find(l => l.giver === id && this.leadOk(l)); },
  leadOk(l) { return !Game.leads[l.id] && (!l.roles || l.roles.includes(Game.role)) && this.b(l.giver).a >= (l.minA || 0) && Game.mi >= 1 && NPCS[l.giver]?.visible && l.giver !== Game.role; },
  async offerLead(npc, l) {
    const r = await runDialogue([...l.ask, { choice: [{ t: "I'll do it.", go: 1 }, { t: 'Not now.', go: 0 }] }], npc);
    if (r.pick?.go) this.startLead(l);
  },
  startLead(l) {
    this.prev = { roam: Game.roam }; Game.side = l; Game.free = false; Game.oi = 0;
    Game.mission = { title: l.title, obj: l.obj(), hour: TOD.hour, noGuard: l.noGuard, side: true };
    $('#hud-chap').textContent = 'Side job'; $('#hud-mtitle').textContent = l.title;
    banner('Side job', l.title, l.blurb); Missions.setObjective(0);
  },
  async sideComplete() {
    const l = Game.side; Game.leads[l.id] = true; Game.side = null; Game.obj = null; Game.mission = null; Game.free = true; Game.roam = !!this.prev?.roam;
    Missions.clearItems(); this.choice({ bond: l.reward.bond, pair: l.reward.pair }); if (l.reward.flag) Game.flags[l.reward.flag] = true; if (l.reward.perk) Game.flags.perk_pruitt = true;
    AudioFX.success(); banner('Side job done', l.title, l.reward.perk ? 'Mr. Pruitt will look the other way. Sometimes.' : `${this.nm(l.giver)} won't forget it.`, true);
    Missions.updateHud(); Missions.save();
  },
  leadPlaces() { return this.freeTime() ? LEADS.filter(l => this.leadOk(l)).map(l => NPCS[l.giver]) : []; },

  /* ---------- between chapters ---------- */
  async enterRoam() {
    Game.roam = true; Game.free = true; Game.mission = null; Game.obj = null; Missions.save();
    const prevText = TEXTS.chapter[Game.role]?.[Game.mi - 1]; if (prevText) setTimeout(() => this.text(prevText[0], prevText[1]), 9000);
    await wait(3400); if (Game.state !== 'play' || !Game.roam) return;
    while (Game.talking || Game.busy) { await wait(300); if (!Game.roam) return; }
    Game.busy = true; await fadeOut(600);
    Game.date = null; Game.day0 = Game.day || 1;
    setAnomalies(false); Vision.target = 0; defaultCast(); if (Game.role !== 'custom') NPCS[Game.role].setVisible(false); this.castFree(); resolveOverlaps();
    Missions.updateHud(); Game.busy = false; await fadeIn(800);
    toast(`Free time. Chapter ${ROMAN[Game.mi]} starts at the gold marker.`); setTimeout(() => toast('People will talk to you now. Press T for your phone.'), 4600);
  },
  nextChapter() { const m = Missions.list()[Game.mi]; return Game.roam && m ? m : null; },
  roamPlace() {
    if (this.meet) { const s = HANGOUT_SPOTS[this.meet.spot]; return { x: s.them[0], z: s.them[1], y: groundAt(s.them[0], s.them[1]) + 2.2, r: 3 }; }
    const m = this.nextChapter(); if (!m) return null; return { x: m.spawn[0], z: m.spawn[1], y: groundAt(m.spawn[0], m.spawn[1]) + 1.4, r: 3, chapter: true };
  },
  startChapter() { Game.roam = false; this.dismiss(false); this.meet = null; Missions.start(Game.mi, 0); },
  // who stands where in free time depends on what you've done to them
  castFree() {
    const N = NPCS, P2 = Game.pairs || {};
    if (['close', 'open'].includes(P2['anya-elise']) && N.anya.visible && N.elise.visible) { N.elise.place(N.anya.pos.x - .2, N.anya.pos.z + 1.3, Math.PI); N.anya.yaw = 0; }
    if (['crush', 'dating'].includes(P2['lisbeth-tyler']) && N.lisbeth.visible && N.tyler.visible) N.tyler.place(67.5, 57.85, 0, { sit: true, y: 1.35 });
    if (P2['steven-tyler'] === 'fight' && N.tyler.visible && !['crush', 'dating'].includes(P2['lisbeth-tyler'])) N.tyler.place(-108, 168, 1.2);
    if (P2['bailey-brit'] === 'split') N.bailey.place(14, -2, 2.4);
    if (P2['anya-steven'] === 'over' && N.steven.visible) N.steven.place(30, 44, 3);
  },

  /* ---------- hangouts ---------- */
  async hangMenu(npc) {
    const keys = Object.keys(HANGOUT_SPOTS);
    const near = this.meet && this.meet.id === npc.id ? this.meet.spot : null;
    const opts = keys.map(k => ({ t: HANGOUT_SPOTS[k].label + (k === near ? ' · <i>here</i>' : ''), spot: k })); opts.push({ t: 'Never mind.', spot: null });
    const r = await runDialogue([[npc.id, pick(['Where to?', 'Sure. Where?', 'Okay. Lead the way.', 'Anywhere but here.'])], { choice: opts }], npc);
    if (r.pick?.spot) await this.hangout(npc, r.pick.spot);
  },
  async hangout(npc, key) {
    const s = HANGOUT_SPOTS[key], id = npc.id, b = this.b(id); if (this.comp === npc) this.dismiss(false); if (this.meet?.id === id) this.meet = null;
    Game.busy = true; Player.frozen = true; if (Game.photo) togglePhoto(false);
    await fadeOut(650);
    if (Player.car) exitCar(true);
    placePlayer(s.me[0], s.me[1], s.me[2]); Player.sitting = s.me[3]?.sit ? { y: s.me[3].y } : null;
    npc.place(s.them[0], s.them[1], s.them[2], s.them[3] || {}); npc.wander = false;
    for (const n of NPCList) if (n !== npc && n.visible && !n.ghost && (Math.hypot(n.pos.x - s.me[0], n.pos.z - s.me[1]) < 1.2 || Math.hypot(n.pos.x - s.them[0], n.pos.z - s.them[1]) < 1.2)) { const w = WANDER[(NPCList.indexOf(n) * 5) % WANDER.length]; n.place(w[0], w[1], 0, { wander: n.def.role === 'Student' }); }
    camOverride(new THREE.Vector3(...s.cam), new THREE.Vector3(...s.look), 3, true);
    await fadeIn(700);
    const first = !Game.hangs[id]; Game.hangs[id] = (Game.hangs[id] || 0) + 1;
    const pool = first && HANGOUT_TALK[id] ? HANGOUT_TALK[id] : HANGOUT_TALK.any;
    const steps = this.norm(pool[(Game.hangs[id] + (Game.day || 1)) % pool.length], id);
    const opener = [['narr', key === 'diner' ? 'Dale drops a basket of fries between you without asking.' : key === 'dock' ? 'The water knocks against the posts. Somewhere across the lake a dog barks twice.' : key === 'bleachers' ? 'The field lights hum. Nobody is practising.' : key === 'tower' ? 'All of Everett from up here, porch lights and the dark line of the woods.' : 'The chapel door is open behind you. Candle smell.']];
    await runDialogue([...opener, ...steps], null);
    this.bond(id, 4, true); this.romance(id, 2);
    // the night it tips over
    const mo = MOMENTS[Game.role]?.[id] || (Game.role === 'custom' ? MOMENTS.custom.any : null);
    if (mo && this.canRomance(id) && b.r >= 55 && !Game.moments[id] && (s.night && TOD.night > .4 || key === 'diner' && b.r >= 70)) {
      camOverride(new THREE.Vector3(...s.cam).lerp(new THREE.Vector3(...s.look), .35), new THREE.Vector3(...s.look), 1.2);
      const r = await runDialogue(this.norm([...mo, { choice: [{ t: `Kiss ${npc.name}.`, kiss: 1 }, { t: 'Take their hand. Not yet.', kiss: 0, romance: 4 }, { t: 'Pull away.', kiss: -1, romance: -12, bond: -3 }] }], id), null);
      const k = r.pick?.kiss ?? 0;
      if (k > 0) { Game.moments[id] = 'kiss'; AudioFX.success(); this.romance(id, 15); this.kissed(id); }
      else if (k < 0) { Game.moments[id] = 'no'; }
    }
    await fadeOut(650);
    setHour((TOD.hour + 1.5) % 24);
    Player.sitting = null; const out = s.out || [s.me[0], s.me[1]];
    placePlayer(out[0], out[1], s.me[2]);
    const home = npc.home ? [...npc.home] : null; const to = s.themOut || [s.them[0], s.them[1]];
    npc.place(to[0], to[1], s.them[2]);
    camRelease(); Cam.yaw = s.me[2];
    Game.busy = false; Player.frozen = false; Missions.save();
    await fadeIn(700);
    if (this.freeTime() && b.a >= 8) this.follow(npc, true); else if (home) npc.placeLater(home[0], home[1], home[2], { sit: home[3] });
  },
  kissed(id) {
    const r = Game.role, P2 = Game.pairs;
    const rumor = (fn, msg) => setTimeout(() => { if (msg) toast(msg, 'rel'); fn(); }, 40000);
    if ((r === 'anya' && id === 'elise') || (r === 'elise' && id === 'anya')) { this.setPair('anya-elise', 'close'); if (['together', 'honest'].includes(P2['anya-steven'])) rumor(() => { this.setPair('anya-steven', 'strained'); this.text('steven', 'why does everyone keep telling me to talk to elise'); }, 'Somebody saw you two. By morning, half of St. Mark’s knows.'); }
    if ((r === 'anya' && id === 'steven') || (r === 'steven' && id === 'anya')) { this.setPair('anya-steven', 'honest'); if (P2['anya-elise'] === 'close' && r === 'anya') rumor(() => { this.setPair('anya-elise', 'secret'); this.text('elise', 'ok. i get it. i really do.'); }); }
    if ((r === 'steven' && id === 'lisbeth') || (r === 'lisbeth' && id === 'steven')) rumor(() => { this.setPair('anya-steven', 'strained'); if (r === 'lisbeth') { this.setPair('anya-lisbeth', 'broken'); this.text('anya', 'you have no idea what you just did'); } else this.text('anya', 'lisbeth?? LISBETH??'); }, 'Somebody saw. Everett is very small.');
    if (r === 'lisbeth' && id === 'tyler') this.setPair('lisbeth-tyler', 'dating');
    if (r === 'custom') { if (id === 'anya' || id === 'steven') rumor(() => this.setPair('anya-steven', 'strained'), 'Somebody saw. Everett is very small.'); if (id === 'lisbeth' || id === 'tyler') this.setPair('lisbeth-tyler', 'strangers', true); }
    setTimeout(() => this.text(id, pick(['i keep thinking about it', 'so that happened', "don't make it weird tomorrow. ok you can make it a little weird"])), 60000);
  },

  /* ---------- company ---------- */
  follow(npc, quiet = false) {
    if (this.comp && this.comp !== npc) this.dismiss(true);
    this.comp = npc; npc.wander = false; npc.pending = null; npc.sit = false; this.banterT = quiet ? 14 : 5;
    if (!quiet) toast(`${npc.name} is with you. Talk to them again to send them home.`);
  },
  dismiss(say) {
    const c = this.comp; if (!c) return; this.comp = null;
    if (c.riding) this.unseat(c);
    if (say) this.say(c, pick(['See you around.', 'Text me.', 'This was nice. Okay. Bye.', 'Later, {name}.']));
    c.target = null; c.wander = c.def.role === 'Student';
    if (c.home) c.placeLater(c.home[0], c.home[1], c.home[2], { sit: c.home[3] });
  },
  seat(car) {
    const c = this.comp; c.riding = car; c.target = null; c.sit = false; car.group.add(c.char.root);
    c.char.root.position.set(-.38, .12, -.15); c.char.root.rotation.set(0, 0, 0); c.char.root.scale.multiplyScalar(.96); c.char.mode = 'sit'; c.char.speed = 0; c.char.root.visible = true;
    this.banterT = rr(5, 9);
  },
  unseat(c) {
    const v = c.riding; if (!v) return; c.riding = null; scene.add(c.char.root); c.char.root.scale.setScalar(c.char.baseScale ?? 1);
    const lx = -Math.cos(v.yaw), lz = Math.sin(v.yaw); const p = { x: v.pos.x + lx * 1.7, z: v.pos.z + lz * 1.7 }; resolveCircle(p, .35, v.pos.y, 1.7);
    c.place(p.x, p.z, v.yaw); c.home = c.home || [p.x, p.z, v.yaw, false];
  },
  updateComp(dt) {
    const c = this.comp; if (!c) return;
    if (!c.visible || !this.freeTime()) { this.dismiss(false); return; }
    if (c.riding) { if (Player.car !== c.riding) this.unseat(c); return; }
    const p = Player.pos, d = Math.hypot(c.pos.x - p.x, c.pos.z - p.z);
    if (Player.car) { const v = Player.car; const dv = Math.hypot(c.pos.x - v.pos.x, c.pos.z - v.pos.z); if (dv < 4.2 && Math.abs(v.speed) < 1) this.seat(v); else if (dv < 30) c.goTo(v.pos.x - Math.cos(v.yaw) * 1.8, v.pos.z + Math.sin(v.yaw) * 1.8, 4.6); return; }
    if (d > 70) { toast(`You lost ${c.name}.`); this.dismiss(false); return; }
    if (d > 2.4) { const bx = p.x - Math.sin(Player.yaw) * 1.1 + Math.cos(Player.yaw) * .9, bz = p.z - Math.cos(Player.yaw) * 1.1 - Math.sin(Player.yaw) * .9; c.goTo(bx, bz, d > 8 ? 5 : d > 4 ? 3.4 : 1.7); }
    else if (c.target && d < 1.6) c.target = null;
    if (c.stuckT > 1.2 && d > 12) { const a = Cam.yaw + Math.PI; const x = p.x + Math.sin(a) * 4, z = p.z + Math.cos(a) * 4; if (!inSolid(x, z)) c.place(x, z, Player.yaw); }
  },
  banter(dt) {
    const c = this.comp; if (!c || Game.talking || Game.busy) return;
    this.banterT -= dt; if (this.banterT > 0) return; this.banterT = rr(17, 30);
    const p = Player.pos; let ctx = 'walk';
    if (c.riding) ctx = Math.abs(Player.car.speed) > 22 ? 'fast' : 'drive';
    else if (p.z < -72) ctx = 'woods'; else if (Math.hypot(p.x + 150, p.z - 162) < 20) ctx = 'diner'; else if (TOD.night > .6 && Math.random() < .4) ctx = 'night';
    const pool = [...(BANTER[c.id]?.[ctx] || []), ...(BANTER.any[ctx] || [])]; if (pool.length) this.say(c, pick(pool));
  },

  /* ---------- voices: subtitles and overheard lines ---------- */
  say(npc, line) { const s = this.sub; s.innerHTML = `<b>${npc.name}</b>${escHTML(line.replace(/\{name\}/g, playerName()))}`; s.style.opacity = 1; s.style.transform = 'translate(-50%,0)'; clearTimeout(this._subT); this._subT = setTimeout(() => { s.style.opacity = 0; s.style.transform = ''; }, 4600); },
  caption(who, line, ms = 5200) { const s = this.sub; s.innerHTML = `<b>${who}</b>${escHTML(line)}`; s.style.opacity = 1; s.style.transform = 'translate(-50%,0)'; clearTimeout(this._subT); this._subT = setTimeout(() => { s.style.opacity = 0; s.style.transform = ''; }, ms); },
  barkAt(n, line) { this.barkN = n; this.bark.textContent = line.replace(/\{name\}/g, playerName()); clearTimeout(this._bkT); this._bkT = setTimeout(() => { this.bark.style.opacity = 0; this.barkN = null; }, 3400); },
  bump(n) {
    if (this.bumpT > 0 || n.ghost) return; this.bumpT = 2.5; this.barkAt(n, pick(BARKS.bump)); if (PEOPLE[n.id]) this.bond(n.id, -1, true);
  },
  barks(dt) {
    this.barkT -= dt; if (this.barkT > 0 || Game.talking || Game.busy || Player.car) return; this.barkT = rr(6, 11);
    const p = Player.pos;
    // people with each other first
    for (const [k, by] of Object.entries(PAIR_BARKS)) {
      const lines = by[Game.pairs?.[k]]; if (!lines) continue; const [a, c] = k.split('-'); const A = NPCS[a], C = NPCS[c];
      if (!A?.visible || !C?.visible || a === Game.role || c === Game.role || A.riding || C.riding) continue;
      if (Math.hypot(A.pos.x - C.pos.x, A.pos.z - C.pos.z) < 4 && Math.hypot(A.pos.x - p.x, A.pos.z - p.z) < 12 && Math.random() < .6) { const [who, l] = pick(lines); this.barkAt(NPCS[who], l); return; }
    }
    const near = NPCList.filter(n => n.visible && !n.hidden && !n.ghost && !n.talking && !n.riding && n !== this.comp && n.talkable && (n.def.role === 'Student' || ['maddie', 'bailey', 'brit'].includes(n.id)) && Math.hypot(n.pos.x - p.x, n.pos.z - p.z) < 9);
    if (!near.length) return;
    const n = pick(near); const r = Math.random();
    const pool = TOD.night > .6 && r < .3 ? BARKS.night : r < .55 && BARKS[Game.role] ? BARKS[Game.role] : BARKS.any;
    this.barkAt(n, pick(pool));
  },
  placeBark() {
    const n = this.barkN, el = this.bark; if (!n) return;
    _mv.set(n.pos.x, (n.sit ? n.seatY + 1.5 : n.pos.y + 2.15), n.pos.z).project(camera);
    const off = _mv.z > 1 || Math.abs(_mv.x) > 1 || Math.abs(_mv.y) > 1 || Math.hypot(n.pos.x - Player.pos.x, n.pos.z - Player.pos.z) > 18;
    el.style.opacity = off || Game.talking ? 0 : 1; el.style.transform = `translate(${(_mv.x * .5 + .5) * innerWidth}px, ${(-_mv.y * .5 + .5) * innerHeight}px) translate(-50%,-100%)`;
  },

  /* ---------- the phone ---------- */
  text(from, body) {
    if (!Game.inbox || Game.state === 'menu') return; Game.inbox.unshift({ from, body, read: false, day: Game.day, t: fmtTime(TOD.hour) }); Game.inbox.length = Math.min(Game.inbox.length, 30);
    AudioFX.tone(1568, .09, { type: 'square', gain: .03, bus: 'ui' }); AudioFX.tone(1568, .09, { type: 'square', gain: .03, bus: 'ui', when: .16 });
    toast(`✉ ${CAST[from]?.name || NPCS[from]?.name || from}: ${body.length > 38 ? body.slice(0, 36) + '…' : body}`, 'sms');
  },
  unread() { return (Game.inbox || []).filter(m => !m.read).length; },
  openPhone() {
    if (Player.car && Math.abs(Player.car.speed) > 3) { toast('Eyes on the road.'); return; }
    this.phoneOpen = true; Game.uiBlock = true; this.ph = { view: 'home', sel: 0, stack: [], item: null }; this.drawPhone(); $('#phone').hidden = false; AudioFX.tone(988, .06, { type: 'square', gain: .03, bus: 'ui' });
  },
  closePhone() { this.phoneOpen = false; Game.uiBlock = false; $('#phone').hidden = true; },
  phoneItems() {
    const v = this.ph.view;
    if (v === 'home') { const it = [{ t: `Messages${this.unread() ? ` (${this.unread()})` : ''}`, go: 'msgs' }, { t: 'Contacts', go: 'contacts' }, { t: 'Side jobs', go: 'leads' }]; const m = this.nextChapter(); if (m) it.push({ t: `Go: Chapter ${ROMAN[Game.mi]}`, act: () => { this.closePhone(); this.startChapter(); } }); it.push({ t: 'Close', act: () => this.closePhone() }); return it; }
    if (v === 'msgs') return Game.inbox.length ? Game.inbox.map(m => ({ t: `${m.read ? '' : '● '}${CAST[m.from]?.name || m.from}: ${m.body}`, go: 'read', item: m })) : [{ t: '(no messages)' }];
    if (v === 'read') return [{ t: this.ph.item.body, big: true }];
    if (v === 'contacts') return PHONEBOOK.filter(id => id !== Game.role && (Game.bond?.[id] || Game.inbox.some(m => m.from === id))).map(id => ({ t: `${CAST[id]?.name || id}${this.b(id).r >= 40 ? ' ♥' : ''}`, act: () => this.call(id) }));
    if (v === 'leads') { const L = LEADS.filter(l => !l.roles || l.roles.includes(Game.role)); return L.map(l => ({ t: `${Game.leads[l.id] ? '✓' : this.leadOk(l) ? '!' : '·'} ${l.title} · ${this.nm(l.giver)}` })); }
    if (v === 'call') return [{ t: this.ph.item, big: true }];
    return [];
  },
  drawPhone() {
    const it = this.phoneItems(); this.ph.sel = clamp(this.ph.sel, 0, Math.max(0, it.length - 1));
    const T = { home: 'MENU', msgs: 'INBOX', read: 'MESSAGE', contacts: 'CONTACTS', leads: 'FAVORS', call: 'CALLING' }[this.ph.view];
    $('#ph-title').textContent = T; $('#ph-time').textContent = fmtTime(TOD.hour);
    $('#ph-list').innerHTML = it.map((x, i) => `<li class="${i === this.ph.sel && !x.big ? 'sel' : ''}${x.big ? ' big' : ''}">${escHTML(x.t)}</li>`).join('');
    const sel = $('#ph-list').children[this.ph.sel]; if (sel) sel.scrollIntoView({ block: 'nearest' });
  },
  phoneKeys() {
    const it = this.phoneItems();
    if (Input.hit('ArrowDown') || Input.hit('KeyS')) { this.ph.sel = (this.ph.sel + 1) % Math.max(1, it.length); AudioFX.ui(); }
    else if (Input.hit('ArrowUp') || Input.hit('KeyW')) { this.ph.sel = (this.ph.sel + it.length - 1) % Math.max(1, it.length); AudioFX.ui(); }
    else if (Input.hit('Enter') || Input.hit('KeyE') || Input.hit('Space')) {
      const x = it[this.ph.sel]; if (x?.go) { if (x.item) { x.item.read = true; this.ph.item = x.item; } this.ph.stack.push([this.ph.view, this.ph.sel]); this.ph.view = x.go; this.ph.sel = 0; AudioFX.ui(); } else if (x?.act) { AudioFX.uiConfirm(); x.act(); }
    } else if (Input.hit('Escape') || Input.hit('Backspace') || Input.hit('KeyT') || Input.hit('KeyQ')) {
      if (this.ph.stack.length) { [this.ph.view, this.ph.sel] = this.ph.stack.pop(); AudioFX.ui(); } else { this.closePhone(); return; }
    }
    if (this.phoneOpen) this.drawPhone();
  },
  call(id) {
    const n = NPCS[id], b = this.b(id); let line;
    if (!this.freeTime()) line = `${CAST[id].name}: "can't talk right now. later?"`;
    else if (!n?.visible) line = `${CAST[id].name}: (voicemail) "It's ${CAST[id].name}. Leave a message, or don't."`;
    else if (b.a < 10) line = `${CAST[id].name}: "...who is this? How did you get this number?"`;
    else if (this.comp === n) line = `${CAST[id].name}: "I'm literally right next to you."`;
    else {
      const keys = Object.keys(HANGOUT_SPOTS); const spot = keys[(Game.day + id.length) % keys.length];
      this.meet = { id, spot }; const s = HANGOUT_SPOTS[spot]; n.wander = false; n.pending = null; n.placeLater(s.them[0], s.them[1], s.them[2]);
      line = `${CAST[id].name}: "Yeah. Meet me at ${({ diner: "Dale's", bleachers: 'the bleachers', dock: 'the dock', chapel: 'the chapel steps', tower: 'the water tower' })[spot]}. Don't be weird about it."`;
      Missions.updateHud();
    }
    this.ph.stack.push([this.ph.view, this.ph.sel]); this.ph.view = 'call'; this.ph.item = line; this.ph.sel = 0;
    AudioFX.tone(440, .4, { type: 'square', gain: .02, bus: 'ui' }); AudioFX.tone(480, .4, { type: 'square', gain: .02, bus: 'ui' });
  },

  /* ---------- the car radio ---------- */
  radioNext() {
    const r = this.radio; r.i = (r.i + 1) % RADIO.length; this.tune(true);
  },
  tune(show) {
    const r = this.radio, st = RADIO[r.i]; AudioFX.stopSong(); r.end = 0; r.talkT = st?.music ? rr(20, 35) : 2.5;
    if (!st || !Player.car) return;
    if (st.music) { const m = AudioFX.startSong(st.music.bpm, 24); if (m) { m.mg.gain.value = .42; r.end = m.start + m.spb * 4 * 24; } }
    AudioFX.noise(.25, { freq: 2400, q: .4, gain: .08, bus: 'ui' });
    if (show) this.caption(st.name, st.songs.length ? `♪ ${pick(st.songs)}` : st.talk.length ? '' : 'Radio off.', 3800);
  },
  radioUpdate(dt) {
    const r = this.radio, st = RADIO[r.i]; if (!st || !Player.car) return;
    if (st.music && r.end && AudioFX.ready && AudioFX.ctx.currentTime > r.end - .1) this.tune(false);
    r.talkT -= dt; if (r.talkT <= 0 && st.talk.length && !Game.talking) { r.talkT = st.music ? rr(40, 70) : rr(9, 13); if (!this.comp?.riding || Math.random() < .5) this.caption(st.name, pick(st.talk), 6500); }
  },

  /* ---------- secrets ---------- */
  found() { return store.get('secrets', {}); },
  buildProps() {
    this.props = new THREE.Group(); scene.add(this.props);
    for (const s of SECRETS) if (s.prop) { const m = makeItem(s.prop, s.x, s.z, this.props); s.mesh = m; }
  },
  secretAt(p) {
    for (const s of SECRETS) {
      if (Math.hypot(s.x - p.x, s.z - p.z) > s.r) continue;
      if (s.hours) { const h = TOD.hour, [a, b] = s.hours; if (a < b ? !(h >= a && h < b) : !(h >= a || h < b)) continue; }
      if (s.prop && this.found()[s.id]) continue;
      return s;
    }
    return null;
  },
  async secret(s) {
    const f = this.found(); const fresh = !f[s.id];
    if (s.fx === 'vision') { Vision.target = .45; AudioFX.whisper(3, .12); }
    if (s.fx === 'whisper') AudioFX.whisper(2.5, .1);
    if (s.fx === 'mirror') { Vision.target = .3; AudioFX.whisper(3, .1); this.mirrorGhost(true); }
    if (s.fx === 'ghost') { const gh = NPCS.ghost; if (!gh.visible) { const a = Player.yaw; const gx = Player.pos.x + Math.sin(a) * 7, gz = Player.pos.z + Math.cos(a) * 7; gh.ghost = true; gh.place(gx, gz, a + Math.PI, { y: groundAt(gx, gz) }); gh.setVisible(true); gh.hidden = false; setTimeout(() => { if (!gh.anomaly) gh.setVisible(false); }, 1400); AudioFX.sting(); } }
    await runDialogue(s.steps, null); Vision.target = 0; if (s.fx === 'mirror') this.mirrorGhost(false);
    if (fresh) { f[s.id] = true; store.set('secrets', f); if (s.mesh) s.mesh.visible = false; AudioFX.pickup(); toast(`Secret · ${s.title} · ${Object.keys(f).length}/${SECRETS.length}`, 'sms'); }
  },

  /* ---------- per-frame ---------- */
  findExtra(p, bd) {
    if (Game.state !== 'play') return null;
    const s = this.secretAt(p); if (s) return { kind: 'life', label: s.label, key: 'E', run: () => this.secret(s) };
    const rp = this.roamPlace(); if (rp?.chapter && Math.hypot(rp.x - p.x, rp.z - p.z) < 3) { const m = this.nextChapter(); return { kind: 'life', label: `Begin Chapter ${ROMAN[Game.mi]} · ${m.title}`, key: 'E', run: () => this.startChapter() }; }
    void bd; return null;
  },
  // Lisbeth's Halloween costume: a paper halo, on whoever is playing her at the moment
  halo() {
    const on = !!(Game.mission && Game.mission.halo) && Game.state === 'play';
    for (const c of [Game.role === 'lisbeth' ? Player.char : null, NPCS.lisbeth?.char]) {
      if (!c || !c.bones || !!c.halo === on) continue;
      if (!on) { c.halo.removeFromParent(); c.halo = null; continue; }
      const h = Object.values(c.bones).find(b => /head$/i.test(b.name)); if (!h) continue;
      c.root.updateMatrixWorld(true); const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.TorusGeometry(.13, .012, 6, 28).rotateX(Math.PI / 2 - .12), new THREE.MeshStandardMaterial({ color: 0xd8a83a, metalness: .75, roughness: .32, emissive: 0x4a3208 })), new THREE.Mesh(new THREE.CylinderGeometry(.004, .004, .2, 5).translate(0, -.09, -.11), new THREE.MeshStandardMaterial({ color: 0x8a7a50 })));
      const p = h.getWorldPosition(new THREE.Vector3()); g.position.copy(p).add(new THREE.Vector3(0, .27, 0)); g.rotation.y = c.root.rotation.y; scene.add(g); g.updateMatrixWorld(true); h.attach(g); c.halo = g;
    }
  },
  // the calendar follows the story: chapters have dates, and free days fill the gaps between them
  today() {
    const L = Missions.list(), m = Game.side ? null : Game.mission; let d = Game.date || (m && m.date);
    if (!d || Game.free || Game.side) { const p = L[Game.mi - 1], n = L[Game.mi], e = p ? p.to || p.date : [11, 1], x = new Date(2004, e[0] - 1, e[1] + 1 + Math.max(0, (Game.day || 1) - (Game.day0 || Game.day || 1))); const lim = n && n.date ? new Date(2004, n.date[0] - 1, n.date[1]) : null; const u = lim && x > lim ? lim : x; d = [u.getMonth() + 1, u.getDate()]; }
    return `${WEEKDAY[new Date(2004, d[0] - 1, d[1]).getDay()]} · ${['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'][d[0] - 1]} ${d[1]} · 2004`;
  },
  update(dt) {
    if (this.lastHour != null && TOD.hour < this.lastHour - 12) { Game.day = (Game.day || 1) + 1; Missions.updateHud(); }
    this.lastHour = TOD.hour;
    { const ds = this.today(); if ($('#hud-date').textContent !== ds) { $('#hud-date').textContent = ds; } this.halo(); }
    this.bumpT -= dt; this.crashT -= dt;
    this.mirrorTick(dt); this.updateComp(dt); this.banter(dt); this.barks(dt); this.placeBark(); this.radioUpdate(dt);
    if (this.meet) { const s = HANGOUT_SPOTS[this.meet.spot]; const n = NPCS[this.meet.id]; if (!this.freeTime() || !n?.visible) this.meet = null; else if (Math.hypot(Player.pos.x - s.them[0], Player.pos.z - s.them[1]) < 4 && !n.pending) { toast(`${n.name} is waiting for you.`); this.meet = null; } }
    // phone traffic
    if (Game.inbox) {
      this.textT -= dt; if (this.textT <= 0) { this.textT = rr(170, 300); if (!Game.talking) { const [f, t] = pick(TEXTS.spam); if (!Game.inbox.slice(0, 6).some(m => m.body === t)) this.text(f, t); } }
      this.leadT -= dt; if (this.leadT <= 0) { this.leadT = 5; if (this.freeTime()) for (const l of LEADS) if (this.leadOk(l) && !Game.leadSeen[l.id] && TEXTS.lead[l.giver]) { Game.leadSeen[l.id] = true; this.text(l.giver, TEXTS.lead[l.giver]); break; } }
    }
    // Leo's ghost: only through the lens
    const o = Game.obj; const want = !!(o && o.hunt && Game.photo && !Game.snapped.size);
    if (want !== this.wantGhost) { this.wantGhost = want; const gh = NPCS.ghost; if (want) { gh.ghost = true; gh.anomaly = true; gh.place(1, -71.2, Math.atan2(Player.pos.x - 1, Player.pos.z + 71.2)); gh.setVisible(true); gh.hidden = false; } else { gh.anomaly = false; gh.setVisible(false); } }
  },
  // the gym mirror: live reflection only while you are inside the gym. At night she sometimes dances in it
  mirrorGhost(on) {
    const gh = NPCS.ghost; if (!gh) return;
    if (on) { if (gh.visible && gh.anomaly && gh.anomaly !== 'mirror') return; gh.ghost = true; gh.anomaly = 'mirror'; gh.dancing = true; const gx = Math.max(49.5, Math.min(Player.pos.x, 77) - 8), gz = Math.max(-9, Math.min(11, Player.pos.z + 1.6)); gh.place(gx, gz, Math.PI / 2); gh.setVisible(true); gh.hidden = false; this.mirrorOn = true; }
    else if (this.mirrorOn) { this.mirrorOn = false; gh.dancing = false; gh.char.root.traverse(o => o.layers.set(0)); if (gh.anomaly === 'mirror') { gh.anomaly = null; gh.setVisible(false); } }
  },
  mirrorTick(dt) {
    const m = World.gymMirror; if (!m) return;
    const [x0, x1, z0, z1] = World.gymMirrorBox, p = Player.pos;
    const inside = !Player.car && p.x > x0 && p.x < x1 && p.z > z0 && p.z < z1; m.visible = inside;
    if (this.mirrorOn) { NPCS.ghost.char.root.traverse(o => o.layers.set(1)); this.mirrorT -= dt; if (this.mirrorT <= 0 && !Game.talking && !this.mirrorHold) this.mirrorGhost(false); }
    if (!inside) { this.mirrorWatch = 0; if (this.mirrorOn) this.mirrorGhost(false); return; }
    const h = TOD.hour, night = h >= 21 || h < 5;
    const facing = Math.cos(Player.yaw - Math.PI / 2) > .7 && p.x > 66 && Math.abs(p.z - 6.9) < 7;
    if (night && facing && !this.mirrorOn && Game.state === 'play' && !Game.busy) { this.mirrorWatch = (this.mirrorWatch || 0) + dt; if (this.mirrorWatch > 4 && (this.mirrorCool || 0) <= 0) { this.mirrorWatch = 0; this.mirrorCool = 90; this.mirrorT = 2.6; this.mirrorGhost(true); AudioFX.whisper(2, .07); } }
    else this.mirrorWatch = 0;
    if (this.mirrorCool > 0) this.mirrorCool -= dt;
  },
  event(name, data) {
    if (name === 'enterCar') { if (this.radio.i >= 0) this.tune(true); }
    if (name === 'exitCar') { AudioFX.stopSong(); }
    if (name === 'crash' && this.comp?.riding && this.crashT <= 0) { this.crashT = 6; this.say(this.comp, pick([...(BANTER[this.comp.id]?.crash || []), ...BANTER.any.crash])); }
    void data;
  },
  blips() { const L = this.leadPlaces().filter(Boolean).map(n => ({ x: n.pos.x, z: n.pos.z, c: '#e8c86a' })); if (this.comp && !this.comp.riding) L.push({ x: this.comp.pos.x, z: this.comp.pos.z, c: '#8fc79a' }); return L; },
  hint() { const n = this.unread(); return `<span><kbd>T</kbd> Phone${n ? ` <b class="badge">${n}</b>` : ''}</span>`; },

  /* ---------- journal & ending ---------- */
  journal() {
    const ppl = Object.entries(Game.bond || {}).filter(([id, b]) => id !== Game.role && CAST[id] && (b.a !== 0 || b.met)).sort((x, y) => y[1].a - x[1].a);
    const word = a => a >= 60 ? 'Inseparable' : a >= 35 ? 'Close' : a >= 15 ? 'Friendly' : a >= 5 ? 'Warming up' : a <= -20 ? 'Done with you' : a < 0 ? 'Wary' : 'Acquaintance';
    const people = ppl.map(([id, b]) => `<div class="tie"><span>${word(b.a)}${b.r >= 25 ? ` <em class="hearts">${'♥'.repeat(Math.min(4, Math.floor(b.r / 25)))}</em>` : ''}${Game.moments?.[id] === 'kiss' ? ' <em class="hearts">✦</em>' : ''}</span><b>${CAST[id].name}</b><div class="bar"><i style="width:${clamp((b.a + 50) / 150 * 100, 2, 100)}%"></i></div></div>`).join('') || '<p class="j-empty">Talk to people. They will start to remember you.</p>';
    const web = Object.entries(Game.pairs || {}).map(([k, v]) => { const [a, c] = k.split('-'); return `<li><b>${this.nm(a)} &amp; ${this.nm(c)}</b><span>${PAIR_TEXT[k]?.[v] || v}</span></li>`; }).join('');
    const f = this.found(); const sec = SECRETS.map(s => `<span class="${f[s.id] ? 'on' : ''}">${f[s.id] ? s.title : '?'}</span>`).join('');
    const L = LEADS.filter(l => !l.roles || l.roles.includes(Game.role)).map(l => `<li class="${Game.leads?.[l.id] ? 'done' : this.leadOk(l) ? 'cur' : 'locked'}"><span class="n">${Game.leads?.[l.id] ? '✓' : '·'}</span><span class="t">${Game.leads?.[l.id] || this.leadOk(l) ? l.title : 'Someone needs a favor'}<small>${Game.leads?.[l.id] || this.leadOk(l) ? `${this.nm(l.giver)}. ${l.blurb}` : 'Get to know people. Check your phone.'}</small></span><span class="s">${Game.leads?.[l.id] ? 'Done' : this.leadOk(l) ? 'Open' : ''}</span></li>`).join('');
    $('#j-life').innerHTML = `<span class="eyebrow">People</span><div class="ties">${people}</div><span class="eyebrow">The web</span><ul class="j-web">${web}</ul><span class="eyebrow">Side jobs</span><ul class="j-list">${L}</ul><span class="eyebrow">Secrets · ${Object.keys(f).length}/${SECRETS.length}</span><div class="j-secrets">${sec}</div>`;
  },
  epilogue() {
    const lines = [];
    for (const [k, v] of Object.entries(Game.pairs || {})) { if (PAIR_INIT[k] === v) continue; const [a, c] = k.split('-'); lines.push(`${this.nm(a)} & ${this.nm(c)}: ${PAIR_TEXT[k][v]}.`); }
    const kiss = Object.entries(Game.moments || {}).filter(([, v]) => v === 'kiss').map(([id]) => CAST[id]?.name); if (kiss.length) lines.push(`You kissed ${kiss.join(' and ')}. Everett is still talking about it.`);
    const best = Object.entries(Game.bond || {}).filter(([id]) => CAST[id] && id !== Game.role).sort((x, y) => y[1].a - x[1].a)[0]; if (best && best[1].a >= 30) lines.push(`${CAST[best[0]].name} would still pick up at 3 AM if you called.`);
    const done = Object.keys(Game.leads || {}).length; if (done) lines.push(`Favors done for Everett: ${done}.`);
    lines.push(`Secrets found: ${Object.keys(this.found()).length}/${SECRETS.length}.`);
    return lines.join('\n');
  },
  init() { this.sub = $('#sub'); this.bark = $('#bark'); this.buildProps(); }
};

/* ---------- small props for side jobs and secrets ---------- */
function makeItem(style, x, z, parent = ItemsLayer) {
  const g = new THREE.Group(); const y0 = groundAt(x, z); const M2 = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .5, ...o });
  if (style === 'cup') { const m = new THREE.Mesh(new THREE.CylinderGeometry(.06, .045, .14, 12, 1, true), M2(0xb01818, { side: THREE.DoubleSide })); m.rotation.z = Math.PI / 2 * (Math.random() < .5 ? 1 : 0); m.position.y = m.rotation.z ? .06 : .07; g.add(m); }
  else if (style === 'cd') { const m = new THREE.Mesh(new THREE.BoxGeometry(.14, .012, .125), M2(0x1a1a20, { roughness: .2 })); m.position.y = .008; m.rotation.y = .4; g.add(m); const d = new THREE.Mesh(new THREE.CylinderGeometry(.058, .058, .002, 24), M2(0xd8dce8, { metalness: 1, roughness: .1 })); d.position.set(.09, .003, .02); g.add(d); }
  else if (style === 'key') { const r = new THREE.Mesh(new THREE.TorusGeometry(.035, .006, 6, 14), M2(0xb8b4a8, { metalness: 1, roughness: .3 })); r.rotation.x = Math.PI / 2; r.position.y = .01; g.add(r); const k = new THREE.Mesh(new THREE.BoxGeometry(.07, .004, .018), M2(0xc8a050, { metalness: 1, roughness: .3 })); k.position.set(.06, .01, 0); g.add(k); }
  else if (style === 'bracelet') { const r = new THREE.Mesh(new THREE.TorusGeometry(.04, .005, 6, 18), M2(0xd8c890, { metalness: 1, roughness: .25 })); r.rotation.x = Math.PI / 2.2; r.position.y = .02; g.add(r); }
  else if (style === 'tape') { const m = new THREE.Mesh(new THREE.BoxGeometry(.19, .025, .1), M2(0x111111)); m.position.y = .955; m.rotation.y = .3; g.add(m); const l = new THREE.Mesh(new THREE.PlaneGeometry(.12, .05), M2(0xe8e0c8)); l.rotation.set(-Math.PI / 2, 0, .3); l.position.y = .9685; g.add(l); }
  else if (style === 'ticket') { const m = new THREE.Mesh(new THREE.PlaneGeometry(.06, .1), M2(0xd8c060)); m.rotation.x = -Math.PI / 2; m.rotation.z = .6; m.position.y = .012; g.add(m); }
  else if (style === 'walkie') { const m = new THREE.Mesh(new THREE.BoxGeometry(.06, .035, .16), M2(0xc8a020)); m.position.y = .018; g.add(m); const a = new THREE.Mesh(new THREE.CylinderGeometry(.005, .005, .1, 5), M2(0x111111)); a.rotation.x = Math.PI / 2; a.position.set(.018, .02, .12); g.add(a); }
  if (parent === ItemsLayer) { const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: World.softDot, color: 0xffd890, transparent: true, opacity: .35, blending: THREE.AdditiveBlending, depthWrite: false })); glow.scale.setScalar(.5); glow.position.y = (g.children[0]?.position.y || 0) + .15; g.add(glow); }
  g.position.set(x, y0, z); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); parent.add(g); return g;
}
