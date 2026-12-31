/* ============================== the story ============================== */
// Five people, four chapters each, along the events of the show: the audition and the initiation at the old convent, the lie,
// the séance that wasn't, the exorcism at the lake house, regionals, the pilgrims on Maple Row, the ball, and the night Grace wakes.
const P = PLACES;
const SPOT = {
  gymCoach: [69, 1, -Math.PI / 2], gymMe: [61, 1, Math.PI / 2],
  dancers: [[59, -1.8], [59, 3.8], [57, -3.8], [57, 5.8], [57, 1]],
  boathouse: [43.6, -206.4, -Math.PI / 2], dockEnd: [61.5, -206], lake: [[40.6, -205.2, 1.2], [44.4, -204.4, -2.2], [41.2, -207.6, .6]],
  booth: [-145.5, 158.4, -Math.PI / 2], fatherAltar: [-72, 0, Math.PI / 2], chapelSteps: [-44, 1.4, Math.PI / 2], hallSteps: [3, -23.4, 0],
  quadAnya: [10, 4, -Math.PI / 2], parkSteven: [-40.5, 64.5, -.6], bleacherSit: [74, 57.85, 0], hallway: [22, -40.5, -Math.PI / 2],
  class: [-22, -53.6, 0], franklin: [-202.4, 165, 2.4], franklinDoor: [-203.4, 157.8, Math.PI], butler: [-202.6, 117, .7], zakaria: [-272.4, 165, 2.6], anderson: [-272.6, 117, .7],
  bedside: [-208.4, 160.6, -2.2]
};
// at the Devil's House, around the fire
const DH = { anya: [-41.6, -161.2, .3], elise: [-43.6, -163.4, 1.2], lisbeth: [-38.2, -160.6, -.2], maddie: [-36, -164.2, -1.5], bailey: [-36.4, -166.6, -1.2], brit: [-37.6, -168, -.8], grace: [-40.4, -168.2, 0], leo: [-37, -160.9, -.4], me: [-39.6, -156.2, Math.PI], fell: [-40.6, -168, 0] };
const RIBBONS = [[-46.6, -161.4], [-33.6, -163.2], [-45.4, -171.2]];
const GHOST_PATH = [[6, -12], [30, -27], [53, -30], [53, -60], [20, -62], [0, -64], [-4, -84], [-12, -104], [-24, -128], [-36, -150], [-38.5, -155.5]];
const COURSE = [[30, 70], [44, 100], [58, 70], [72, 100], [86, 70], [100, 100], [110, 85]];
const put = (n, s, o) => n.place(s[0], s[1], s[2], o);
const carLot = () => { const c = World.vehicles.find(v => v.name === 'Steven' && !v.ai); return [c ? c.pos.x + 3 : -40, c ? c.pos.z + 5 : 66]; };
const setDate = (m, d) => { Game.date = [m, d]; };
// a hard cut: fade, move everyone, fade back. `skip` is true when a saved chapter is being fast-forwarded.
function cut(skip, x, z, yaw, { hour, fn } = {}) {
  const go = () => { placePlayer(x, z, yaw); Cam.yaw = yaw; Cam.pitch = .12; if (hour != null) setHour(hour); if (fn) fn(NPCS); };
  if (skip) return go();
  Game.busy = true; Player.frozen = true;
  fadeOut(700).then(async () => { go(); await wait(250); await fadeIn(1000); Game.busy = false; Player.frozen = false; });
}
const lions = (N, spots) => ['maddie', 'bailey', 'brit'].forEach((k, i) => N[k].place(spots[i][0], spots[i][1], spots[i][2] ?? Math.PI / 2));
const atGym = N => { put(N.coach, SPOT.gymCoach); lions(N, SPOT.dancers); };
const atHouse = N => { for (const k of ['anya', 'elise', 'maddie', 'bailey', 'brit']) if (k !== Game.role) put(N[k], DH[k]); standGrace(...DH.grace); };
const atLake = N => { put(N.maddie, SPOT.lake[0], { y: .7 }); put(N.brit, SPOT.lake[1], { y: .7 }); put(N.bailey, SPOT.lake[2], { y: .7 }); };
// the people who come to Maple Row to be healed
const pilgrims = N => { [['benji', -211.5, 150.4], ['melanie', -208.8, 149.2], ['olivia', -201.4, 149.6], ['claire', -199, 150.8], ['amy', -206.2, 151.4], ['eden', -213.4, 152.2]].forEach(([k, x, z]) => N[k] && N[k].place(x, z, 0, { wander: false })); };
const bed = () => P.grace_bed, curb = () => ({ x: -205, z: 147, r: 9 });

const MISSIONS = {
  anya: [
    { title: 'The Body of Satan', halo: true, date: [10, 31], before: true, graceHome: false, blurb: "Halloween, 2004. An old convent in the woods, called the Devil's House by everyone who has ever been a Lion. Tonight you make Grace Franklin one.", hour: 23.1, spawn: [0, -66, Math.PI], dread: .04,
      cast: N => { atHouse(N); N.lisbeth.setVisible(false); },
      obj: [
        { type: 'goto', place: () => ({ x: -39, z: -156, r: 4 }), text: "Take the trail to the Devil's House. They're waiting for their captain." },
        { type: 'talk', npc: 'grace', text: 'Welcome Grace Franklin', dlg: [
          ['grace', "Hi, Captain. Is it okay that I wore white? Maddie said costumes, and I didn't know what a person wears to this."], ['me', "It's perfect. You look like a First Communion."],
          ['grace', "I told my dad it was a sleepover. That isn't the worst lie. We are going to be up all night."],
          ['narr', 'Maddie, on her crutch, lifts a little tin over the candles and says it in her best Father Franklin voice: the body of Satan. Everybody laughs and says amen. Grace looks at you before she looks at the pill.'],
          { choice: [{ t: "You don't have to, you know.", rel: { lions: -1 }, flag: 'warnedGrace', then: [['grace', "Did you, when it was you?"], ['me', '...Yeah.'], ['grace', "Then okay. I've wanted this since I was nine."]] }, { t: "Everybody does it. It's just a joke.", rel: { lions: 1 }, then: [['grace', 'A joke. Okay.'], ['narr', 'She crosses herself first. That gets the biggest laugh of the night.']] }] }
        ] },
        { type: 'interact', place: () => ({ ...P.altar, r: 3.4 }), label: 'Lead the prayer', text: 'Stand at the altar and lead the ritual', dlg: [
          ['me', 'O Satan. Hear thy Lions.'], ['narr', 'Shrieks. Bailey is crying with laughter.'], ['me', 'We offer thee a virgin, Grace Franklin, and in return we ask for first place at regionals.'],
          ['narr', "\"Second's fine!\" says Brit. Grace lies down on the altar with her arms out, giggling, and closes her eyes. For a moment nobody laughs. The candles all lean the same way."] ] },
        { type: 'talk', npc: 'elise', text: 'Elise has gone to stand by the wall', dlg: [
          ['elise', "Come here. Everything is soft. Is everything soft?"], ['me', "You're high, Lise."], ['elise', "So are you. That's why you'll let me say it."],
          ['narr', "Her hand is on your sleeve, and then it isn't on your sleeve, it's holding yours. She leans in. It would be the easiest thing you have ever done."],
          { choice: [{ t: 'Pull away.', rel: { elise: -1 }, flag: 'pulledAway', then: [['me', "I'm with Steven."], ['elise', "I know who you're with."]] }, { t: 'Let it happen. For a second.', rel: { elise: 1 }, flag: 'kissed', then: [['narr', 'A second. Then somebody laughs on the other side of the fire and you step back as if she had burned you.'], ['elise', "Right. Okay. Of course."]] }] },
          ['narr', 'Voices at the door. Leo Anderson, and his sister behind him in a gold paper halo, telling everyone she has come as God.'], ['narr', "Then Maddie, not laughing: \"Anya? Something's wrong with Grace.\""]
        ], after: () => { layGrace(...DH.fell); NPCS.lisbeth.setVisible(true); put(NPCS.lisbeth, DH.lisbeth); put(NPCS.leo, DH.leo); } },
        { type: 'vision', place: () => ({ ...P.altar, r: 3 }), ghostAt: () => [-40, -171.6], text: 'Get to Grace', after: 'Her whole body is shaking, heels drumming on the stone. Then it stops. Everything stops. For one second somebody in a white dress is standing over her, looking down.' },
        { type: 'talk', npc: 'lisbeth', text: 'Lisbeth is the only one not screaming', dlg: [
          ['lisbeth', "Do you have a car?"], ['me', "Steven's. I've got his keys, I drove him here, he's passed out in the..."], ['lisbeth', "Then we take her to the hospital. You and me. Everybody else goes home and nobody says anything. Now, Anya."],
          ['narr', 'It is the first time all night anybody has told you what to do. You could kiss her for it.']
        ], after: skip => { const [x, z] = carLot(); cut(skip, x, z, -.6, { hour: 23.8, fn: N => { sendGrace(false); for (const k of ['lisbeth', 'leo', 'elise', 'maddie', 'bailey', 'brit']) N[k].setVisible(false); } }); } },
        { type: 'car', text: "Lisbeth has Grace in the back seat. Get in Steven's car (F)." },
        { type: 'goto', place: curb, text: 'Drive. Out past the diner, along Maple Row.', after: skip => { const say = [['lisbeth', "Stop. Anya, stop the car."], ['lisbeth', "Her heart's not going. I had my hand on it. It just... it's not going."], ['me', "The hospital is ten minutes..."], ['lisbeth', "For what? She's gone. If we walk in there with her we go to jail. Her house is right there. She fell asleep. People die in their sleep."], ['narr', 'You wait for someone to say no. There are only two people in the car who can talk.']];
          cut(skip, -204, 155, 0, { hour: .3, fn: N => { N.lisbeth.setVisible(true); put(N.lisbeth, SPOT.franklin); for (const k of ['michael', 'theresa']) N[k].setVisible(false); } }); if (!skip) setTimeout(() => runDialogue(say, null), 2300); } },
        { type: 'interact', place: bed, label: 'Lay Grace down', text: "Carry Grace to her own bed. Her father's truck is gone; he's on nights.", dlg: [
          ['narr', 'She weighs nothing. You take off her shoes, because you would, if you were going to sleep. Lisbeth pulls the blanket up. There is a rosary on the lamp and a computer still logged in.'],
          ['narr', "Lisbeth has found the Lions jacket on the chair, the new one, FRANKLIN across the back. She is wearing it. She is looking at herself in the dark window."],
          ['me', 'What are you doing? Take it off.'], ['narr', 'And behind you, in the bed, Grace Franklin breathes in.'] ], after: () => graceHome(true) },
        { type: 'talk', npc: 'lisbeth', text: "Lisbeth hasn't moved", dlg: [
          ['lisbeth', "Did you hear that?"], ['me', "She's breathing. Lisbeth, she's breathing."],
          { choice: [{ t: 'We have to call somebody.', rel: { lisbeth: -1 }, flag: 'wantedCall', then: [['lisbeth', "And say what? That we thought she was dead so we tucked her in?"], ['narr', "Headlights slide over the ceiling. You both drop to the floor. When they've gone, you're both already running."]] }, { t: 'Then she sleeps it off. We were never here.', rel: { lisbeth: 1 }, then: [['lisbeth', "We were never here."], ['narr', 'She hangs the jacket back on the chair. She smooths the shoulders flat.']] }] }
        ] }
      ], end: "At six in the morning Leo Anderson climbs in at Grace's window to say he's sorry about a drawing, and can't wake her up. He is the one who calls the ambulance." },
    { title: 'What We Say', date: [11, 3], blurb: "Grace is in a coma. The doctors found nothing in her blood. Lisbeth says Leo was her secret boyfriend. The Lions have a rehearsal, an empty spot, and one story.", hour: 16.6, spawn: [-10, 18, Math.PI / 2],
      cast: N => { atGym(N); N.lisbeth.place(56, 8, Math.PI / 2); put(N.father, SPOT.hallSteps); put(N.elise, [66, -5, -1.2]); },
      obj: [
        { type: 'talk', npc: 'father', text: "Father Franklin is on the main hall steps. Grace's uncle, before anything else.", dlg: [
          ['father', "Anya. I'm told the Lions had a gathering on Halloween."], ['me', 'We stayed in. Movies. Grace went home early.'],
          ['father', "With this Leo Anderson. So Lisbeth tells me. It's strange. My niece told me everything and she never once told me his name."],
          { choice: [{ t: "She was shy about it. We teased her.", rel: { father: -1 }, flag: 'liedFather', then: [['father', 'I see. Thank you.'], ['narr', 'He writes one word in a little book. You read it upside down. It is your name.']] }, { t: 'I have to get to practice, Father.', then: [['father', "Of course. I'll keep a candle for all of you."]] }] }
        ] },
        { type: 'goto', place: () => P.gym_floor, text: "Get to the gym. You're late." },
        { type: 'rhythm', diff: 1, text: 'Lead the routine, with a hole in it' },
        { type: 'talk', npc: 'lisbeth', text: 'Lisbeth is waiting by the far wall', dlg: [
          ['lisbeth', "You need a sixth. You need somebody who already knows the routine."], ['me', "I can't just hand you her spot. She's been gone three days."],
          ['lisbeth', "I let you copy my test, and you let me into a party. That's how this works, right? So here's another one. I don't tell anyone whose car it was."],
          { choice: [{ t: "Fine. You're in.", rel: { lisbeth: 1, lions: -1 }, flag: 'gaveSpot', then: [['lisbeth', "Tell them it was your idea. It'll sound better."]] }, { t: 'You were in that car too.', rel: { lisbeth: -1 }, then: [['lisbeth', "Yeah. But I'm nobody. Nobody would even be surprised."], ['narr', 'She is right, and she says it so flatly that you say yes.']] }] }
        ] },
        { type: 'talk', npc: 'maddie', text: 'Maddie wants a vote. Now, before Coach comes back.', dlg: [
          ['maddie', "I can't do it. We gave her drugs, Anya. We asked Satan for regionals and then she dropped. I want to tell them. All of us, together. Hands up."],
          ['narr', "Maddie's hand goes up. Olivia's, halfway. Every other girl on the floor is looking at you."],
          { choice: [{ t: 'Keep your hand down.', rel: { lions: 1 }, flag: 'votedNo', then: [['narr', 'You look at the floor. So does everybody. It is over in ten seconds.'], ['maddie', "Okay. So that's who we are."]] }, { t: 'Say it for all of them: the tests came back clean.', rel: { lions: -1 }, then: [['me', "There was nothing in her blood, Mads. Nothing. So it wasn't us."], ['maddie', "Then what was it?"], ['narr', 'Nobody has an answer to that. It is so much worse than the other thing.']] }] }
        ] },
        { type: 'vision', place: () => ({ x: 64, z: 2, r: 4 }), ghostAt: () => [71, 4], text: 'Run the turn once more, alone', after: 'In the mirror there are seven of you. The seventh is in white, barefoot, half a count ahead. When the lights steady there is only a wet footprint, drying.' }
      ], end: "Elise swears by Sunday she'll fix it so nobody ever asks about pills again. She won't tell you how. She only winks." },
    { title: 'Faking It', date: [11, 13], blurb: "Grace is breathing on her own and they've brought her home, still asleep. You told the Lions to think about dancing: a weekend's rehearsal at Bailey and Brit's lake house. It did not stay a rehearsal.", hour: 21.6, spawn: [0, -66, Math.PI], dread: .08,
      cast: N => { atLake(N); put(N.elise, SPOT.boathouse, { y: .7 }); N.lisbeth.place(45.6, -205.2, -1.8, { y: .7 }); N.lisbeth.setVisible(false); },
      obj: [
        { type: 'goto', place: () => P.boathouse, text: 'Follow the trail down to the lake house' },
        { type: 'talk', npc: 'maddie', text: "Maddie has had mushrooms and won't put the crucifix down", dlg: [
          ['maddie', "It's in the room. It's been in the room since Halloween. We called it, Anya, and it came, and it's in one of us."], ['me', "Mads. Drink some water."],
          ['maddie', 'Look at my leg. It hurts more every day. It is punishing me. I want it out. I want somebody to do an exorcism and I want it tonight.'],
          { choice: [{ t: "Nobody's doing an exorcism.", rel: { lions: -1 }, then: [['narr', '"I will," says somebody by the door. Lisbeth is already lighting the candles.']] }, { t: "Fine. If it'll calm you down.", rel: { lions: 1 }, then: [['narr', 'Lisbeth steps forward as though she had been waiting for her cue. She knows all the words. She grew up on them.']] }] }
        ], after: () => { NPCS.lisbeth.setVisible(true); } },
        { type: 'talk', npc: 'lisbeth', text: 'Stop Lisbeth, or let her', dlg: [
          ['lisbeth', "One of us is lying to God. Somebody in this room pretended to see Grace Franklin in front of the whole church."], ['narr', 'She is saying things nobody has told her. Things you typed. Things Elise typed, at two in the morning, to you.'],
          ['elise', "Okay. Okay! I faked it. The fit, the vision. I did it so they'd stop looking at us."], ['lisbeth', 'Hold her.'],
          ['narr', "And they do. Your team, hands on her wrists. She looks past all of them at you."],
          { choice: [{ t: 'Let her go. That is an order.', rel: { elise: 2, lisbeth: -1 }, flag: 'stoodUp', then: [['narr', 'Two of them let go. It is not enough of them.']] }, { t: 'Say nothing.', rel: { elise: -2 }, then: [['narr', "You were the captain of this team. You notice it, very clearly, in the past tense."]] }] },
          ['narr', "Then Brit screams. It comes out from under the boards, thick as a wrist, and lifts its head in the middle of the candles. A rattlesnake. In November."],
          ['narr', "Lisbeth doesn't scream. She takes the axe down off the wall and brings it down once."]
        ], after: () => { put(NPCS.elise, [55, -205.4, Math.PI / 2], { y: .7 }); } },
        { type: 'talk', npc: 'elise', text: 'Elise has gone out to the end of the dock', dlg: [
          ['elise', "They think I brought it. The snake. They think it was in me."], ['me', "They're scared."], ['elise', "Of me. You told a priest you saw it too. You backed me up in front of everyone. Why couldn't you do it in there?"],
          { choice: [{ t: "Because I did see her. I wasn't faking.", rel: { elise: 1 }, flag: 'honestElise', then: [['elise', '...What?'], ['narr', 'It is the only thing you have told anyone in two weeks that was true.']] }, { t: "Because I'm the captain.", rel: { elise: -1 }, then: [['elise', "No you're not. Did you not see who they were looking at?"]] }] },
          ['elise', "I'm going home. Tell Coach I'm sick."]
        ], after: () => { NPCS.elise.setVisible(false); } },
        { type: 'vision', place: () => P.dock, ghostAt: () => SPOT.dockEnd, ghostY: .7, text: 'Someone is still standing at the end of the dock', after: "Not Elise. The water is black and very still, and she has her back to you, and she is wearing Elise's jacket." }
      ], end: "In the morning Maddie walks to breakfast without a limp. Nobody can explain it. Lisbeth's name is already on the back of a jacket." },
    { title: 'Coming Out', ball: true, date: [11, 27], blurb: "The debutante ball. Third at regionals, on to nationals, pilgrims on Maple Row, a bishop asking about sainthood. And Steven wants to know why there's a necklace in his car.", hour: 20.2, spawn: [30, 2, Math.PI / 2], dread: .12,
      cast: N => { put(N.steven, [58, 4, -1.6]); put(N.elise, [63, -5, -1.2]); put(N.lisbeth, [70, 3, -1.6]); N.tyler.place(68, 6, -2); N.coach.setVisible(false); pilgrims(N); put(N.father, SPOT.bedside); put(N.catherine, SPOT.anderson); },
      obj: [
        { type: 'goto', place: () => P.gym_floor, text: 'The ball, in the gym. Smile.' },
        { type: 'talk', npc: 'elise', text: "Elise is by the far wall. She isn't dancing.", dlg: [
          ['elise', "I remembered something. That night, late, I was walking home, and Steven's car went past me. Slowly. I thought, he's too drunk to drive."], ['elise', "He was, wasn't he? He was too drunk to drive."],
          ['me', 'Elise...'], ['elise', "It was you. You and her. You put Grace in that bed. And you let me fall down on the floor of a church for you."],
          { choice: [{ t: 'I thought she was dead.', rel: { elise: 1 }, then: [['elise', "And that's supposed to be the good part?"]] }, { t: 'I was protecting us.', rel: { elise: -1 }, then: [['elise', "There's no us. There's you, and there's whoever is standing in front of you."]] }] }
        ] },
        { type: 'talk', npc: 'steven', text: 'Steven has been waiting to cut in', dlg: [
          ['steven', "I found her necklace. The little cross. Under my back seat. I've been going out of my mind, Anya. I thought I did it. I can't remember that night and I thought I'd hurt her."],
          ['steven', "I got rid of it. I got rid of it for me. Was it you?"],
          { choice: [{ t: 'Yes.', rel: { steven: 1 }, flag: 'toldSteven', then: [['narr', "He nods for a long time, as if you'd given him directions."], ['steven', "You watched me think it was me."]] }, { t: 'I was going to tell you.', rel: { steven: -1 }, then: [['steven', "When? At the wedding?"], ['narr', 'He takes the flower off his shirt and puts it, very gently, in your hand.']] }] }
        ], after: skip => cut(skip, -196, 140, -.6, { hour: 22.6, fn: N => { for (const k of ['steven', 'tyler']) N[k].setVisible(false); put(N.elise, [-203.2, 151.6, 0]); put(N.maddie, [-198, 152.4, -.4]); N.lisbeth.place(-201.6, 154.4, Math.PI); } }) },
        { type: 'talk', npc: 'lisbeth', text: "Maple Row is full of candles. Lisbeth is on the Franklins' lawn, telling it.", dlg: [
          ['lisbeth', "...and she was dead. I had my hand on her heart and she was dead, and I put on her jacket and I asked. And she came back."], ['narr', "Some of them are kneeling. Lisbeth looks straight at you, radiant, waiting for you to call her a liar."],
          { choice: [{ t: "It's true. She was dead. I was there.", rel: { lisbeth: 1 }, then: [['narr', 'The sound the crowd makes is not a cheer. It is lower than that.']] }, { t: 'Tell them the rest of it, Lisbeth.', rel: { lisbeth: -1 }, then: [['lisbeth', 'You tell them. You were driving.']] }] }
        ] },
        { type: 'goto', place: bed, text: "Go in. Go to Grace." },
        { type: 'talk', npc: 'father', text: 'Father Franklin is sitting with her', dlg: [
          ['father', "Madeline has told me about the pills. I have told the bishop. There will be no saint. And yet they are all still out there." ], ['father', "Whatever you've come to say, you can say it in front of her."],
          { choice: [
            { t: "I gave it to her. I drove the car. And I love Elise.", end: 'truth', then: [['narr', 'You say all of it. The window is open; you hear the lawn go quiet. You say her name last.']] },
            { t: "It was Lisbeth. She told me to leave her.", end: 'blame', then: [['father', 'She is seventeen, and new, and has no one. How convenient that has been for all of you.']] },
            { t: "I came to say goodnight to her.", end: 'silence', then: [['father', 'Then say it.'], ['narr', "You can't. You open your mouth and you honestly cannot."]] }] }
        ] }
      ] }
  ],
  elise: [
    { title: 'Slot Six', date: [10, 29], to: [10, 31], before: true, graceHome: false, blurb: "Maddie's leg is broken and the Lions are one short. Two girls are auditioning. You and Anya get to pick, which means Anya gets to pick, and you get to agree.", hour: 16.4, spawn: [30, 2, Math.PI / 2],
      cast: N => { atGym(N); put(N.anya, [64, -3, -2.6]); N.lisbeth.place(56, 8, Math.PI / 2); standGrace(54.6, 6.6, Math.PI / 2); },
      obj: [
        { type: 'goto', place: () => P.gym_floor, text: 'Get to the gym' },
        { type: 'rhythm', diff: 1, text: 'Show them the routine' },
        { type: 'talkN', npcs: ['grace', 'lisbeth'], text: 'Talk to the two girls', dlgs: {
          grace: [['grace', "I prayed about it, and then I felt bad, because I think I prayed for the other girl to trip."], ['grace', "She didn't. She was really good. You should tell her that."], { choice: [{ t: "You're allowed to want things, Grace.", rel: { lions: 1 }, then: [['grace', "Am I? I'll look it up."]] }, { t: "Hold the turn on eight. That's all you're missing.", then: [['grace', 'On eight. Okay. Thank you. On eight.']] }] }],
          lisbeth: [['lisbeth', "Lisbeth. With an S. We moved here in August."], ['lisbeth', "I know every count. I taught myself off the tape in the library. I don't need to be friends with anybody, I just need to be in it."], { choice: [{ t: 'That was the wrong answer, but I liked it.', then: [['lisbeth', "What's the right answer?"], ['narr', "You look over at Anya. That's the right answer."]] }, { t: "We'll let you know.", rel: { lions: 1 } }] }]
        } },
        { type: 'talk', npc: 'anya', text: 'Decide, with Anya', dlg: [
          ['anya', 'Grace.'], ['me', "Lisbeth was cleaner."], ['anya', "Lisbeth looks at us like she's reading the label. Grace looks at us like we're Christmas. Grace."],
          { choice: [{ t: 'Whatever you say, Captain.', rel: { anya: 1 } }, { t: "Poor Grace. She has no idea what she's won.", rel: { anya: -1 }, then: [['anya', "It's one party. Nobody ever died of it."]] }] }
        ], after: skip => cut(skip, ...DH.me, { hour: 23.3, fn: N => { setDate(10, 31); atHouse(N); for (const k of ['lisbeth', 'coach']) N[k].setVisible(false); } }) },
        { type: 'talk', npc: 'maddie', text: "Two nights later. Halloween, the Devil's House.", dlg: [
          ['maddie', 'The body of Satan.'], ['me', 'Amen.'], ['narr', "It tastes like aspirin. Maddie gives one to Grace and does the voice again. Later everyone will remember who was holding the tin."]
        ] },
        { type: 'talk', npc: 'anya', text: "Anya's laughing at something. You want it to be you.", dlg: [
          ['anya', "Hi."], ['me', "Hi. You have wax on your hand."], ['narr', "You take it off with your thumbnail. She lets you. There's music from the car stereo and the whole ruined roof is full of stars and you have been in love with her since you were eleven years old."],
          { choice: [{ t: 'Kiss her.', rel: { anya: 1 }, flag: 'kissed', then: [['narr', "For a moment she's right there. Then her hands are on your shoulders and there's a foot of cold air between you."], ['anya', "Don't. Elise, don't."]] }, { t: 'Say it instead.', rel: { anya: 1 }, then: [['me', "I don't want to be your best friend."], ['anya', "...Don't say things you can't take back."]] }] },
          ['narr', 'Somebody has let the Anderson kids in. You turn around to tell them to leave, and Grace Franklin is on the floor.']
        ], after: () => layGrace(...DH.fell) },
        { type: 'vision', place: () => ({ ...P.altar, r: 3 }), ghostAt: () => [-40, -171.6], text: 'Go to her', after: "She's shaking so hard her teeth click. Anya and the new girl lift her between them. \"Go home,\" Anya says. \"All of you. We've got her.\" You never ask where they took her. You should have asked." }
      ], end: "Walking home alone on Maple Row, you see Steven's car roll past with its lights off. You think: he shouldn't be driving. Then you forget about it for a month." },
    { title: 'Unholy Thoughts', date: [11, 7], blurb: "Tyler still has the rest of the pills. Father Franklin has a drawing of a bound lamb and a lot of questions. You have an idea, and it's a terrible one.", hour: 17.2, spawn: [-30, 48, Math.PI],
      cast: N => { N.tyler.place(-42, 67, -2.4, { wander: false }); put(N.father, SPOT.fatherAltar); put(N.anya, [-60, -2.0, -Math.PI / 2]); N.catherine.place(-52, 2.0, -Math.PI / 2); put(N.leo, [-22, 6, .4]); },
      obj: [
        { type: 'talk', npc: 'tyler', text: "Tyler sold them to Maddie. Make him get rid of what's left.", dlg: [
          ['tyler', "Why does everyone think I..."], ['me', "Because you did, Tyler. Where are they?"], ['narr', "He looks at the cop car by the gate. He looks at the bag in his hand. And then, God help him, he swallows them."],
          ['me', 'TYLER.'], ['tyler', "They're gone! You said get rid of them!"],
          { choice: [{ t: 'Walk him to the nurse. Now.', rel: { tyler: 2 }, then: [['narr', "He holds your hand the whole way and tells you that you have beautiful elbows. He'll live."]] }, { t: 'Drink water. Tell no one.', rel: { tyler: -1 }, then: [['tyler', 'I love you, Elise. I love this parking lot.']] }] }
        ] },
        { type: 'talk', npc: 'leo', text: 'Leo Anderson is sitting on the quad, soaking wet', dlg: [
          ['leo', "Steven's friends put me in the fountain. Because of the drawing. Because of what your team said about me."], ['leo', "I wasn't her boyfriend. I was helping her with trig. She saw my sketchbook and told me to go home. That's the last thing she ever said to me."],
          { choice: [{ t: "I'm sorry. It'll stop. I promise.", rel: { lions: -1 }, flag: 'kindLeo', then: [['leo', "How would you know?"], ['narr', "Because you're about to give them something else to look at."]] }, { t: 'What was the drawing?', then: [['leo', "Her. Like the Zurbarán. The lamb, tied up on the stone. I didn't mean it badly. I thought it was the saddest thing I'd ever seen."]] }] }
        ] },
        { type: 'goto', place: () => ({ x: -58, z: 0, r: 3.4 }), text: 'Sunday Mass. Everybody is in the chapel.' },
        { type: 'interact', place: () => ({ x: -66, z: 0, r: 4 }), label: 'Fall', text: 'Walk up the aisle, in front of everyone', dlg: [
          ['narr', 'You practised it in your bedroom with a pillow. Eyes back. Hands like hooks. You let your knees go.'], ['narr', 'The floor is freezing. Somebody screams, and it goes through the pews like wind through corn.'],
          ['me', "Grace! Grace, I see her! She's standing by the altar!"], ['narr', "You find Anya's face, upside down, white as paper. You wink."] ] },
        { type: 'talk', npc: 'father', text: "Father Franklin is holding your head", dlg: [
          ['father', 'Elise. Look at me. What did you see?'],
          { choice: [{ t: "She was with the Devil.", rel: { father: 1 }, flag: 'devil', then: [['narr', "It just comes out. It's a great line. You see it land on every face in the room."]] }, { t: 'She was asking for help.', rel: { father: -1 }, then: [['father', "...Then God forgive us, for not hearing it first."], ['narr', "He's crying. You hadn't planned on that."]] }] }
        ] },
        { type: 'talk', npc: 'anya', text: 'Get your applause from Anya', dlg: [
          ['me', "Well? Tell me I'm a genius."], ['anya', "I told him I saw her too."], ['me', "Ha! Perfect. Good..."], ['anya', "Lise. I wasn't acting."] ] }
      ], end: "By Monday it's a headline. By Tuesday Bailey and Brit have seen her as well. You didn't tell them to." },
    { title: 'The Tape', date: [11, 19], to: [11, 20], blurb: "The Lions threw you out at the lake with their hands on your wrists. But you kept something you stole from the Andersons: a cassette labelled SERVICE, AUG. '03. Regionals are tomorrow.", hour: 19.3, spawn: [-262, 134, Math.PI], dread: .06,
      cast: N => { put(N.leo, SPOT.anderson); N.catherine.place(-203.4, 151.5, 0); N.lisbeth.setVisible(false); put(N.anya, SPOT.butler); },
      obj: [
        { type: 'talk', npc: 'leo', text: "Leo's home alone. You said you'd come and study.", dlg: [
          ['leo', "You took it, didn't you? The tape. It was in the box under the stairs."], ['me', 'What is it, Leo?'], ['leo', "Church. Our old church. We don't... you should give it back. Lisbeth will know. She always knows."],
          { choice: [{ t: "I'll bring it back tomorrow. I swear.", rel: { lions: 1 }, then: [['leo', "Don't watch it by yourself."]] }, { t: "She did something to me, Leo. I need to know what she is.", then: [['leo', "She's my sister."], ['leo', "...It was her fault. That's what Mom says. It was because she didn't believe hard enough."]] }] }
        ] },
        { type: 'goto', place: () => P.butler, text: "Take it to Anya's. Hers is the only VCR you trust." },
        { type: 'talk', npc: 'anya', text: 'Anya is up late, packing for regionals', dlg: [
          ['anya', "You're not supposed to be here."], ['me', "I'm not supposed to be anywhere. Move over."],
          ['narr', "A plywood stage. Hymns, a drum kit. A man with Lisbeth's eyes lifts a rattlesnake over his head like a trophy, and a girl in the front row, fifteen, is meant to take it from him. She shakes her head. He turns to look at her."],
          ['narr', "You both watch it happen. You both keep watching after. On the tape a woman is screaming the same thing over and over: you didn't believe, you didn't believe."],
          ['anya', "...That's her dad."], ['me', "She's seen somebody die before. That's why she didn't scream."],
          { choice: [{ t: 'Can I stay? Just till it stops playing in my head.', rel: { anya: 2 }, flag: 'stayed', then: [['narr', 'She drags the quilt down off the bed. You sit against the wall in front of the blue screen until it gets light, like you did when you were nine, her head on your shoulder.'], ['anya', "I'm sorry about the lake. I should have broken their fingers."]] }, { t: 'We could use this.', rel: { anya: -1 }, then: [['anya', "Listen to yourself."], ['narr', "You do. You eject the tape."]] }] }
        ], after: skip => cut(skip, 52, 1, Math.PI / 2, { hour: 15.2, fn: N => { setDate(11, 20); atGym(N); N.maddie.setVisible(false); put(N.anya, [64, -3, -2.6]); N.lisbeth.setVisible(true); N.lisbeth.place(59, -1.8, Math.PI / 2); } }) },
        { type: 'talk', npc: 'lisbeth', text: 'Regionals. Maddie collapsed in a lift, and Lisbeth is warming up in her place.', dlg: [
          ['lisbeth', "She saw Grace. Right at the top. She let go."], ['me', "She hadn't eaten in three days. And you knew. You kept telling her how much lighter she felt."],
          { choice: [{ t: 'I saw the tape, Lisbeth.', flag: 'toldTape', then: [['narr', "For a second she's fifteen and in the front row."], ['lisbeth', "Then you know what happens to people who don't believe me."]] }, { t: "What do you want? Really?", then: [['lisbeth', "What you have. I just want it to be mine and not on loan."]] }] }
        ] },
        { type: 'rhythm', diff: 3, text: 'Regionals. Dance it anyway.' }
      ], end: "Third place. Third goes to nationals. On the bus home Anya falls asleep on your shoulder, in front of everybody, and doesn't move when she wakes up." },
    { title: 'The Ball', ball: true, date: [11, 27], blurb: "Paper lanterns, punch, the whole town in the gym. Anya kissed you in front of Steven and then stopped returning your calls. And something about his car has been bothering you.", hour: 20.0, spawn: [30, 2, Math.PI / 2], dread: .12,
      cast: N => { put(N.steven, [58, 4, -1.6]); put(N.anya, [63, -5, -1.2]); put(N.lisbeth, [70, 3, -1.6]); N.tyler.place(68, 6, -2); N.coach.setVisible(false); pilgrims(N); put(N.father, SPOT.franklinDoor); },
      obj: [
        { type: 'goto', place: () => P.gym_floor, text: 'Be presented to society' },
        { type: 'talk', npc: 'steven', text: "Steven's all in black, looking at the exit", dlg: [
          ['me', "Halloween. You drove past me on Maple Row, really late, with your lights off."], ['steven', "I didn't drive anywhere. Tyler had to carry me. Anya had my keys."], ['narr', 'You both stand there and hear it.'],
          { choice: [{ t: "It wasn't you, Steven. Whatever you've been thinking.", rel: { steven: 2 }, then: [['narr', "He sits down on the bottom bleacher as if someone had cut a string. He's been carrying it for four weeks."]] }, { t: 'Say nothing. Go and find her.', rel: { steven: -1 } }] }
        ] },
        { type: 'talk', npc: 'lisbeth', text: 'Lisbeth has worn her Lions jacket to the ball', dlg: [
          ['me', "You and Anya. You took her home. You put her in bed and you left her there."], ['lisbeth', "She was dead, Elise."], ['lisbeth', "I'm not saying it to be dramatic. She was dead, and then I put this on, and she wasn't. You faked a miracle. I did one."],
          { choice: [{ t: 'You need help.', then: [['lisbeth', "I've got plenty now. Go and look at Maple Row."]] }, { t: 'I believe that you believe it.', then: [['lisbeth', "That's the nicest thing you've ever said to me."]] }] }
        ] },
        { type: 'talk', npc: 'anya', text: 'Anya', dlg: [
          ['anya', "You look..."], ['me', "Don't. It was Steven's car. It was you driving."], ['anya', "Her heart stopped. I thought... I couldn't think. Lisbeth could think."],
          ['me', "I stood up in a church and lost my mind for you. They held me down on a floor. And you knew the whole time and you let me."],
          { choice: [{ t: "I would have forgiven you, if you'd told me.", rel: { anya: 1 }, flag: 'forgives' }, { t: "You're a coward.", rel: { anya: -1 }, then: [['anya', "I know."]] }] }
        ], after: skip => cut(skip, -196, 140, -.6, { hour: 22.8, fn: N => { for (const k of ['steven', 'tyler']) N[k].setVisible(false); put(N.anya, [-203.6, 152.4, Math.PI]); put(N.maddie, [-198, 152.4, -.4]); N.lisbeth.place(-200.2, 154.6, Math.PI); } }) },
        { type: 'vision', place: () => ({ x: -205, z: 150, r: 6 }), ghostAt: () => [-207.8, 158.2], text: "The whole town is on the Franklins' lawn", after: "She's in the window. Then the window is just a window, with a lamp in it, and a moth going round and round the lamp." },
        { type: 'talk', npc: 'anya', text: "Anya's in front of the crowd, shaking", dlg: [
          ['anya', "My name is Anya Butler. I'm the captain of the Lions. I gave Grace Franklin a pill on Halloween and when her heart stopped I put her in her bed and went home."], ['narr', "Nobody makes a sound. She's looking for you. She finds you."],
          ['anya', "And I'm in love with Elise Zakaria. I should have said that first. I think if I'd been able to say that, I could have said the rest."],
          { choice: [{ t: 'Walk up and take her hand.', end: 'truth' }, { t: 'Let her stand there on her own.', end: 'alone' }, { t: 'Tell them your part: you faked it.', end: 'quit' }] }
        ] }
      ] }
  ],
  lisbeth: [
    { title: 'Dressed as God', halo: true, date: [10, 31], before: true, graceHome: false, blurb: "You lost the spot to Grace Franklin. But you let Anya Butler copy your test, and she owes you, and there's a party. Your costume is a gold paper halo. You're going as God.", hour: 21.4, spawn: [-262, 134, Math.PI],
      cast: N => { put(N.leo, [-266.4, 125.6, .4]); put(N.catherine, SPOT.anderson); atHouse(N); },
      obj: [
        { type: 'talk', npc: 'catherine', text: "Tell your mother you're going to a study group", dlg: [
          ['catherine', "Lisbeth Ann. What is on your head?"], ['me', "It's a costume. I'm an angel."], ['catherine', "Your father would weep to see it. If he were here. And whose fault is it that he isn't?"],
          { choice: [{ t: 'Mine, Mama.', then: [['catherine', 'Say your prayers before you go.'], ['narr', 'You say them. You could say them asleep. You could say them under water.']] }, { t: 'Say nothing. Leave.', then: [['narr', 'The door is a very light door. You have thought about that before.']] }] }
        ] },
        { type: 'talk', npc: 'leo', text: "Leo's on the porch, tearing up a drawing", dlg: [
          ['leo', "She saw my sketchbook. Grace. She looked at me like I was something on the road."], ['me', "What did you draw?"], ['leo', "It doesn't matter. I want to say sorry. Is she going to be at your thing?"],
          { choice: [{ t: 'Come on, then. Get your coat.', then: [['leo', "Really? ...You're a good sister."]] }, { t: "She's not worth it, Leo.", then: [['leo', "She is, though."], ['narr', 'He follows you anyway. He always does.']] }] }
        ], after: skip => cut(skip, ...DH.me, { hour: 23.5, fn: N => { put(N.leo, DH.leo); } }) },
        { type: 'talk', npc: 'anya', text: "The Devil's House. Find Anya.", dlg: [
          ['anya', "You came. And you're... wow. What are you?"], ['me', 'God.'], ['anya', "Of course you are."], ['narr', "Everybody laughs, and it's nearly with you. On the altar Grace Franklin sits up, sees you and waves, as though you were friends. In your jacket. In your spot."],
          { choice: [{ t: 'Wave back.', rel: { lions: 1 }, then: [['narr', 'You wave back.']] }, { t: 'Look her in the eye and wish it.', flag: 'wished', then: [['narr', "You don't even use words. You just want it as hard as you have ever wanted anything. And she falls."]] }] }
        ], after: () => layGrace(...DH.fell) },
        { type: 'interact', place: () => ({ x: -40.4, z: -167.4, r: 3.4 }), label: 'Kneel beside her', text: 'Everyone is screaming. Go to Grace.', dlg: [
          ['narr', "You've seen this before. Not the same, but the same colours. You put two fingers under her jaw the way they showed you after it was too late to be useful."], ['me', "Whose car is that outside? Anya. Anya. Look at me. Whose car?"], ['anya', "Steven's."], ['me', 'Good. Take her feet.'] ],
          after: skip => { const [x, z] = carLot(); cut(skip, x, z, -.6, { hour: 23.8, fn: N => { sendGrace(false); for (const k of ['anya', 'leo', 'elise', 'maddie', 'bailey', 'brit']) N[k].setVisible(false); } }); } },
        { type: 'car', text: "Anya can't get the key in. You drive. (F)" },
        { type: 'goto', place: curb, text: 'Out past the diner, along Maple Row', after: skip => { cut(skip, -204, 155, 0, { hour: .3, fn: N => { N.anya.setVisible(true); put(N.anya, SPOT.franklin); for (const k of ['michael', 'theresa']) N[k].setVisible(false); } }); if (!skip) setTimeout(() => runDialogue([['anya', 'Why are we stopping?'], ['me', "Because her heart did."], ['narr', "You say it perfectly calmly. You'll be frightened of that later. You carry her in between you, past the crucifix, past the school pictures."]], null), 2300); } },
        { type: 'interact', place: bed, label: 'Tuck her in', text: 'Put Grace in her bed', dlg: [
          ['narr', 'Blanket. Pillow. You close her eyes. On the chair is the jacket: maroon wool, gold letters, FRANKLIN.'], ['narr', "It fits. Of course it fits. In the black window there's a Lion with a halo. You think, not even a prayer, just a thought: let me have this."], ['narr', 'Grace Franklin breathes in.'] ], after: () => graceHome(true) }
      ], end: "It was you. Wasn't it? You asked for it, and then you asked for it back." },
    { title: 'Leverage', date: [11, 9], to: [11, 10], blurb: "Leo's the town pervert because of a lie you told. You got the spot because of a secret you kept. Elise is starting to do the arithmetic. You need to know what she knows.", hour: 18.4, spawn: [-196, 142, Math.PI], dread: .05,
      cast: N => { put(N.michael, SPOT.franklin); N.theresa.setVisible(false); N.catherine.place(-206.6, 163.6, 0); put(N.elise, [66, -5, -1.2]); put(N.anya, SPOT.gymMe); N.father.place(-200.6, 157.8, Math.PI); },
      obj: [
        { type: 'talk', npc: 'father', text: "Father Franklin is outside his brother's house", dlg: [
          ['father', "Lisbeth. I spoke to your brother. I asked if he loved my niece and he asked me what kind of love. He doesn't talk like a boy with a secret girlfriend."], ['father', 'Are you certain of what you told me?'],
          { choice: [{ t: 'She made me promise not to tell.', rel: { father: -1 }, then: [['narr', "It's so easy. It's like laying bricks."]] }, { t: 'Maybe I got it wrong.', rel: { father: 1 }, flag: 'softened', then: [['father', "Maybe. I'll pray on that word."]] }] }
        ] },
        { type: 'talk', npc: 'michael', text: "Ask to borrow Grace's notes", dlg: [
          ['michael', "You're on the team with her. Go on in. Everything's how she left it. Her computer keeps making that door noise. I don't know how to turn it off, and I don't want to learn."] ] },
        { type: 'interact', place: bed, label: "Read Grace's screen", text: 'Look at the computer in her room', dlg: [
          ['narr', "Grace's name is still signed in. There's a chat open: all the Lions, every night, because nobody ever took her off the list. They forgot she was in it."],
          ['narr', "elise: the fit was fake obv. anya: mine wasnt. maddie: my leg still hurts am i being punished. brit: we SAW her. bailey: shut UP brit"], ['narr', "It goes back pages. Everything they're afraid of, in order. You press PRINT."],
          { choice: [{ t: 'Type something. As Grace.', flag: 'typedGrace', then: [['narr', "You type: hi. Four people sign off at the same second."]] }, { t: 'Just take the pages.', then: [['narr', 'Behind you, your mother is standing in the doorway with her hand on a hospital plug. Neither of you says a word about it, ever.']] }] } ] },
        { type: 'talk', npc: 'catherine', text: "Your mother is in the hall. She shouldn't be here.", dlg: [
          ['catherine', "That girl should have gone on home to God. It's not right, a body lying there like a door left open."], ['me', "Mama. What did you do?"], ['catherine', "I told it to go back to hell. And it looked at me."],
          ['narr', "Alarms, then, from the bed. Michael Franklin runs past you both. You take your mother's wrist, and walk her home, and count your steps."] ],
          after: skip => cut(skip, 44, 1, Math.PI / 2, { hour: 16.6, fn: N => { setDate(11, 10); atGym(N); put(N.anya, [64, -3, -2.6]); put(N.elise, [66, -5, -1.2]); } }) },
        { type: 'rhythm', diff: 2, text: "Dance it on Grace's marks" },
        { type: 'talk', npc: 'elise', text: 'Elise has been counting too', dlg: [
          ['elise', "Leo says you brought him. To the Devil's House. You told everyone you weren't there."], ['elise', "And then there was a vote, and suddenly you're on the team. Funny."],
          { choice: [{ t: 'Ask Anya who told her to pick me.', rel: { anya: -1 }, flag: 'splitThem', then: [['narr', "She looks across the gym at Anya, and something you didn't have to build at all comes down by itself."]] }, { t: 'You faked a seizure in a church, Elise.', rel: { lions: -1 }, then: [['elise', "Who told you that?"], ['narr', 'You smile. You have eleven pages of who.']] }] }
        ] }
      ], end: "That night you lay the pages out on your bed and underline the useful parts in yellow. Scripture has always been about knowing where to look." },
    { title: 'Exorcism', date: [11, 13], blurb: "Mushrooms, candles, a lake house full of girls who think they're cursed, and a stack of their secrets in your bag. Maddie is begging for someone to cast it out. You know how that goes.", hour: 22.2, spawn: [18, -160, 2.7], dread: .1,
      cast: N => { atLake(N); put(N.elise, SPOT.boathouse, { y: .7 }); N.anya.place(45.6, -205.2, -1.8, { y: .7 }); },
      obj: [
        { type: 'goto', place: () => P.boathouse, text: 'Go in' },
        { type: 'talk', npc: 'maddie', text: 'Maddie is on her knees', dlg: [
          ['maddie', "Your dad was a preacher. You said. Can you do it? Can you get it out?"], ['me', "Do you believe I can?"], ['maddie', 'Yes. Yes. Please.'],
          ['narr', "That's all it ever takes. You lay your hand on her bad leg and you hear his voice come out of your mouth, the whole rise and fall of it, and the hair stands up on every arm in the room."] ] },
        { type: 'talk', npc: 'elise', text: 'Turn to Elise', dlg: [
          ['me', "There's a liar in this room. She stood up in God's house and played a part."], ['elise', "How do you... Fine. I faked it. Are you happy?"],
          { choice: [{ t: 'Hold her down.', rel: { lions: 1, anya: -1 }, flag: 'heldElise', then: [['narr', "They do it. You didn't even raise your voice."]] }, { t: 'Say you forgive her.', rel: { anya: 1 }, then: [['elise', "I don't want you to forgive me, you psycho, I want you to go HOME."], ['narr', "It's the wrong thing to say to a room that needs it to be true. They hold her down on their own."]] }] },
          ['narr', "Then you hear it, before any of them. You'd know that sound anywhere. Dry peas in a jar."]
        ] },
        { type: 'interact', place: () => ({ x: 41.6, z: -204, r: 3.2 }), label: 'Take down the axe', text: "There's an axe on the wall, by the workbench", dlg: [
          ['narr', "It has its head up, in the middle of the candles, swaying, and it is looking only at you. Everyone in the world is screaming. You are fifteen years old. He's holding it out to you. Take it, baby. Believe."], ['narr', 'You bring the axe down.'], ['narr', "It's very quiet. Blood on your socks. Maddie stands up. She stands up on the bad leg, and looks at it, and starts to cry."] ] },
        { type: 'talk', npc: 'anya', text: 'Anya is staring at you', dlg: [
          ['anya', "What are you?"],
          { choice: [{ t: "I'm a Lion.", rel: { lions: 1 }, then: [['narr', "Somebody starts it, Brit you think, very low: Li-ons. Li-ons. Someone puts a jacket round your shoulders. This time it's got your name on it."]] }, { t: "I'm the one who cleans up after you.", rel: { anya: -1 }, then: [['narr', "She doesn't argue. Outside, a car door slams. Elise is leaving, and Anya doesn't go after her."]] }] }
        ] },
        { type: 'vision', place: () => P.dock, ghostAt: () => SPOT.dockEnd, ghostY: .7, text: 'Wash your hands in the lake', after: "She's sitting on the end of the dock with her feet in the water. \"You didn't have to do the voice,\" says Grace." }
      ], end: "Maddie's x-ray is clean. The doctor blames the first x-ray. The Lions don't. They look at you the way people used to look at your father." },
    { title: 'Holy Trinity', date: [11, 26], to: [11, 27], blurb: "Your mother found the jacket and packed the car for West Virginia. She did not pack you. You live in Anya Butler's spare room now, and there are four hundred people on Grace Franklin's lawn.", hour: 20.4, spawn: [-262, 134, Math.PI], dread: .12,
      cast: N => { put(N.catherine, SPOT.anderson); put(N.leo, [-266.4, 125.6, .4]); put(N.anya, SPOT.butler); put(N.tyler, SPOT.booth, { sit: true, y: .06 }); pilgrims(N); put(N.father, SPOT.bedside); },
      obj: [
        { type: 'talk', npc: 'catherine', text: 'Your mother is packing', dlg: [
          ['catherine', "Leo's coming with me. There's a church in Mingo County that will have us."], ['me', 'And me?'], ['catherine', "He held it out to you. In front of everyone. All you had to do was believe, for one second, and take it. And you shook your head, and he looked away from it to look at you."],
          { choice: [{ t: 'I was fifteen, Mama.', flag: 'saidIt', then: [['catherine', 'So was David.']] }, { t: "I can do it now. I brought someone back.", then: [['catherine', "I know what you brought. I've seen what's in that bed."], ['narr', "She closes the suitcase. On top is the tape, SERVICE, AUG. '03. She'll watch it again tonight, and you'll be the one who gets the phone call."]] }] }
        ] },
        { type: 'goto', place: () => P.diner, text: "Walk. Dale's is open." },
        { type: 'talk', npc: 'tyler', text: 'Tyler is in the booth. He slides the fries over without asking.', dlg: [
          ['tyler', "You don't have to say anything. I'm actually great at that. I can talk for like an hour."],
          { choice: [{ t: 'My mom left.', rel: { tyler: 1 }, then: [['tyler', "...Okay. So you can have my mom. She's a lot, but there's plenty of her."], ['narr', "You laugh, and then you're not laughing, and he comes round to your side of the booth and just sits there."]] }, { t: 'Do you think I did it? Grace?', rel: { tyler: 1 }, then: [['tyler', "I think you're a girl who likes ranch. That's all I've got."]] }] }
        ], after: skip => cut(skip, -192, 128, -.9, { hour: 21.6, fn: N => { setDate(11, 27); put(N.elise, [-201.6, 152.6, 0]); put(N.anya, [-204.2, 152.6, 0]); put(N.maddie, [-198, 152.4, -.4]); N.brit.place(-196.6, 150.4, -.4); N.bailey.place(-195.6, 151.6, -.4); } }) },
        { type: 'talk', npc: 'maddie', text: "The night of the ball. The Lions have come to the Franklins' lawn straight from the gym.", dlg: [
          ['maddie', "Is it true? What you told the girls?"], ['me', "She died in that car. I put on her jacket and I asked for her back. And she came."], ['narr', 'Maddie gets down on her knees in the wet grass. Then the person behind her does.'],
          { choice: [{ t: 'Let them kneel.', rel: { lions: 1 }, flag: 'knelt', then: [['narr', "It goes all the way back to the road, like wind through corn."]] }, { t: 'Get up, Maddie. Please get up.', rel: { lions: -1 }, then: [['maddie', "I can walk, Lisbeth. You did that."], ['narr', "She doesn't get up."]] }] }
        ] },
        { type: 'goto', place: bed, text: 'Go in to her' },
        { type: 'vision', place: () => ({ ...P.grace_bed, r: 3 }), ghostAt: () => [-209.6, 163.4], text: 'Look at what you made', after: "There are two of her. One's in the bed. The other one is at the window, listening to them sing, and she's wearing your halo." },
        { type: 'talk', npc: 'father', text: "Father Franklin knows. It's all over his face.", dlg: [
          ['father', "Anya is on the lawn, telling them. The pill, the car, all of it. I am asking you as her uncle, not as a priest: was my niece dead?"],
          { choice: [
            { t: "Yes. And we left her. I'm the one who said to.", end: 'confess', then: [['father', 'Thank you.'], ['narr', 'He covers his face. You have waited over a year for somebody to cry about something you did, instead of at you.']] },
            { t: 'Yes. And I raised her.', end: 'pact', then: [['narr', "He takes a step back. He actually takes a step back."]] },
            { t: "I don't know what I did. I don't know what I am.", end: 'blame', then: [['father', "No. Nor do any of us. Sit down, child."]] }] }
        ] }
      ] }
  ],
  steven: [
    { title: 'Blank', date: [11, 5], blurb: "You drove the girls to a party on Halloween. Tyler gave you something. The next thing you know it's morning. Since then Grace Franklin is in a coma, your girlfriend won't look at you, and there's a hole where the night should be.", hour: 16.3, spawn: [40, 50, Math.PI / 2],
      cast: N => { N.tyler.place(61.5, 57.85, 0, { sit: true, y: 1.35 }); N.leo.place(4.6, 7.4, -2.6); N.benji.place(6.6, 6.2, -1.8, { wander: false }); put(N.father, SPOT.chapelSteps); },
      obj: [
        { type: 'goto', place: () => ({ x: 30, z: 66, r: 4 }), text: 'Get to the start line on Lions Field' },
        { type: 'course', points: COURSE, time: 40, text: 'Sprints: hit every cone' },
        { type: 'talk', npc: 'tyler', text: 'Tyler is on the bleachers', dlg: [
          ['me', 'Halloween. After you gave me that thing. What did I do?'], ['tyler', "You told a tree it was doing a good job. Then you lay down in the back of my truck and you were gone, man."],
          ['me', "How did my car get home?"], ['tyler', "...Huh."],
          { choice: [{ t: "What do you mean, huh?", then: [['tyler', "I mean I figured you drove it. And I didn't love thinking about that, so I stopped."]] }, { t: "Forget it.", rel: { tyler: 1 }, then: [['tyler', 'Forgotten. See, look how easy.']] }] },
          ['tyler', "Hey, the guys have got that Anderson kid down by the fountain. The one with the drawing. You coming?"]
        ] },
        { type: 'talk', npc: 'leo', text: "They've got Leo Anderson at the fountain", dlg: [
          ['narr', "Two of your teammates have him by the shirt. His hair's dripping. He isn't even fighting them. The whole quad is watching to see what number twelve does."],
          { choice: [{ t: "Let him go. That's enough.", rel: { lions: -1 }, flag: 'savedLeo', then: [['narr', "They look at you as if you'd switched sides of the field. They let go."], ['leo', "I didn't touch her. I did think about her, though. I think that's the same."]] }, { t: 'Did you hurt Grace?', flag: 'dunkedLeo', then: [['narr', "Nobody hears him say no, because he's under the water again. You're holding one of his arms. You don't remember taking it."], ['leo', "I thought about her! Okay? I thought about her, I'm sorry, I'm sorry..."]] }] }
        ] },
        { type: 'talk', npc: 'father', text: 'Father Franklin saw all of it from the chapel steps', dlg: [
          ['father', "He told me the terrible thing he'd done. He had thoughts. I absolved him in about a minute. I am less sure what to do about you, Steven."],
          { choice: [{ t: "What if you did something and don't remember it?", rel: { father: 1 }, then: [['father', "Then you'd want very badly for someone to tell you. And I would wonder who was working so hard not to."]] }, { t: 'I just want my girlfriend back.', then: [['father', "Ask her where she went, then."]] }] }
        ] }
      ], end: "The seat of your car was pushed forward on Monday morning. Nobody drives your car but you. You moved it back and didn't tell anyone." },
    { title: 'Corner Booth', date: [11, 12], blurb: "Anya and Elise both say they've seen Grace Franklin with the Devil. The whole school is praying. You'd settle for dinner.", hour: 18.0, spawn: [-20, 46, -2.4],
      cast: N => { put(N.anya, SPOT.booth, { sit: true, y: .06 }); N.elise.place(-44, 1.4, Math.PI / 2); },
      obj: [
        { type: 'talk', npc: 'elise', text: 'Elise is on the chapel steps', dlg: [
          ['me', "Did you really see her? Elise, honestly."], ['elise', "Do you want honestly, or do you want to sleep?"], ['me', "What did I do to make Anya hate me?"], ['elise', "Nothing. God, Steven. That's what's so awful about it. You've never done anything."],
          { choice: [{ t: "She talks to you. Tell her I'm trying.", rel: { elise: 1 }, then: [['elise', "I'll tell her."], ['narr', "She looks so sad about it that you nearly understand."]] }, { t: 'Is there someone else?', rel: { elise: -1 }, then: [['elise', "Go to dinner."]] }] }
        ] },
        { type: 'goto', place: () => P.parking, text: 'Get to your car in the student lot' },
        { type: 'car', text: 'Get in (F). The maroon one.' },
        { type: 'goto', place: () => P.diner_lot, text: "Drive to Dale's Diner on Route 9" },
        { type: 'talk', npc: 'anya', text: 'Sit with Anya', dlg: [
          ['anya', "I got you a shake. I drank it. Sorry."], ['narr', "It's the most like herself she's been in two weeks. You'd do anything to keep her there."],
          ['me', "Anya, on Halloween, did somebody borrow my car?"], ['narr', 'She has a really good face for cards. It moves about a millimetre.'], ['anya', 'Why?'],
          { choice: [{ t: 'The seat was wrong.', rel: { anya: -1 }, flag: 'askedSeat', then: [['anya', "You were really out of it, Steven. You don't remember what you did."], ['narr', "She says it gently. It's only later, on the way home, that you hear what she said."]] }, { t: 'No reason.', rel: { anya: 1 }, then: [['anya', "Then eat your fries."], ['narr', 'She takes your hand across the table. Hers is freezing.']] }] }
        ] },
        { type: 'vision', place: () => P.diner_lot, ghostAt: () => [-146, 146], text: 'Go back out to the car', after: "Someone's sitting in the back seat. A girl, upright, hands in her lap, like you're giving her a ride home. You open the door. It smells of candles." }
      ], end: "You drive home with the window down and don't once look in the mirror." },
    { title: 'The Necklace', date: [11, 22], blurb: "They came third at regionals. Pilgrims are camping on Maple Row. You're cleaning out your car for Thanksgiving, and there's something under the back seat.", hour: 16.6, spawn: [-30, 56, .4], dread: .06,
      cast: N => { N.tyler.place(-47.5, 71, .9, { wander: false }); put(N.elise, SPOT.butler); N.anya.place(-200.9, 117.6, -1.2); N.lisbeth.setVisible(false); pilgrims(N); N.melanie.place(-30, 62, 2, { wander: false }); },
      obj: [
        { type: 'interact', place: () => { const [x, z] = carLot(); return { x, z, r: 4.5 }; }, label: 'Reach under the back seat', text: 'Clean out the car', dlg: [
          ['narr', 'Gum. A quarter. A fry from the Bush administration. Then something thin that pours into your palm like water.'], ['narr', "A little gold cross on a chain. GRACE, on the back. She's wearing it on every poster in town."], ['narr', "You sit down on the asphalt. You think: I did it. You wait for the memory to come and agree with you."] ] },
        { type: 'talk', npc: 'tyler', text: 'Show Tyler', dlg: [
          ['tyler', "Where'd you..."], ['me', "My car. Ty, what if it was me? What if I hit her, or I... I don't remember. I don't remember anything."], ['tyler', "Hey. Hey. Look at me. No. You carry spiders outside in a cup."], ['tyler', 'Give me that.'],
          { choice: [{ t: 'Give it to him.', rel: { tyler: 1 }, flag: 'gaveNecklace', then: [['tyler', "What necklace? There. Best friends since second grade. That's what it's for."], ['narr', "You hear it go into the storm drain. It's a very small sound."]] }, { t: 'We should give it to Father Franklin.', rel: { tyler: -1 }, then: [['tyler', "And say what? You'd be on the news by six."], ['narr', "He takes it out of your hand, and you let him, and that's the thing you'll remember."]] }] }
        ] },
        { type: 'car', text: 'You need to see Anya. Get in the car (F).' },
        { type: 'goto', place: () => ({ x: -200, z: 132, r: 8 }), text: 'Drive to the Butler house on Maple Row' },
        { type: 'talk', npc: 'anya', text: "The door's open. They're both inside.", dlg: [
          ['narr', "They're soaked. Elise and Lisbeth had a fight and it ended in the swimming pool. Anya's got a towel round Elise's shoulders and she's holding on to both ends of it."], ['narr', "She sees you. She sees you seeing. And she turns back round and kisses Elise anyway, quickly, like jumping off something."],
          ['anya', 'Steven...'],
          { choice: [{ t: 'How long?', rel: { anya: -1 }, then: [['anya', "I don't know. Since I was eleven?"]] }, { t: "I'm not even mad. Why am I not mad?", rel: { anya: 1, elise: 1 }, then: [['anya', "Because you knew."], ['narr', "You did. It's almost a relief to remember something."]] }] }
        ] }
      ], end: "Tyler lets you sit in his truck and not talk. Lisbeth Anderson's in there too, wrapped in his jacket. Apparently it's that kind of night." },
    { title: 'Black Tie', ball: true, date: [11, 27], blurb: "The debutante ball. You said you'd be Anya's escort back in September, and you don't break promises. But tonight you want your night back.", hour: 20.2, spawn: [30, 2, Math.PI / 2], dread: .1,
      cast: N => { put(N.anya, [63, -5, -1.2]); put(N.elise, [58, 5, 1.6]); put(N.lisbeth, [70, 3, -1.6]); N.tyler.place(68, 6, -2); N.coach.setVisible(false); pilgrims(N); put(N.father, SPOT.bedside); },
      obj: [
        { type: 'goto', place: () => P.gym_floor, text: 'Find Anya at the ball' },
        { type: 'talk', npc: 'elise', text: 'Elise gets to you first', dlg: [
          ['elise', "Halloween. I saw your car on Maple Row at midnight, with the lights off. I thought you were driving."], ['me', "I was unconscious in Tyler's truck. I didn't have my..."], ['narr', 'Keys.'], ['elise', "No. You didn't."],
          { choice: [{ t: 'So it was never me.', rel: { elise: 1 }, then: [['elise', "It was never you. I'm so sorry. Somebody should have told you that weeks ago."]] }, { t: 'Did you know?', then: [['elise', 'Four minutes. I have known for four minutes.']] }] }
        ] },
        { type: 'talk', npc: 'anya', text: 'Ask her', dlg: [
          ['me', "You drove her home in my car."], ['anya', "Yes."], ['me', "I found her necklace. I thought I'd killed her, Anya. I went to confession for it. I wrote a letter to my mom."], ['anya', "I know. I mean, I didn't know. I saw you getting thin and I didn't ask."],
          { choice: [{ t: "Why didn't you just tell me?", then: [['anya', "Because you would have done the right thing."]] }, { t: 'Walk away from her.', rel: { anya: -1 }, then: [['narr', "Across the whole gym floor. Everyone moves out of your way."]] }] }
        ], after: skip => cut(skip, -196, 140, -.6, { hour: 22.6, fn: N => { N.tyler.setVisible(false); put(N.elise, [-201.6, 152.6, 0]); put(N.anya, [-203.4, 153.4, Math.PI]); N.lisbeth.place(-199.4, 154.6, Math.PI); } }) },
        { type: 'goto', place: () => ({ x: -204, z: 150, r: 5 }), text: "Maple Row. There's a crowd on the Franklins' lawn." },
        { type: 'talk', npc: 'father', text: "Go in. Tell Grace's uncle about the necklace.", dlg: [
          ['me', "I had her necklace, Father. It's gone now. I let my friend get rid of it because I thought it was me."], ['father', "And was it?"], ['me', "No. I was asleep. I missed the whole thing. I lent somebody my car and I missed the whole thing."],
          ['narr', "Through the window you can hear Anya's voice. She's telling them. She's telling all of them."],
          { choice: [{ t: 'Go out and stand next to her.', end: 'stay' }, { t: "Stay here, with Grace. Somebody should.", end: 'know' }, { t: 'Go home.', end: 'home' }] }
        ] }
      ] }
  ],
  custom: [
    { title: 'The New Kid', date: [11, 2], blurb: "Second week at St. Mark's Catholic High School. A sophomore named Grace Franklin didn't wake up on Monday, and the school paper has decided you're the only person nobody has bothered lying to yet.", hour: 15.8, spawn: [0, 30, Math.PI],
      cast: N => { put(N.ruth, SPOT.hallSteps); put(N.lisbeth, SPOT.quadAnya); put(N.catherine, SPOT.chapelSteps); N.anya.place(36, -1.5, -Math.PI / 2); },
      obj: [
        { type: 'talk', npc: 'ruth', text: 'Meet Ruth on the main hall steps', dlg: [
          ['ruth', "You're the transfer. {name}, right? Ruth. I run the St. Mark's Herald, which is a generous way of saying I own a stapler."], ['narr', "She hands you a scuffed camcorder. Somebody's written LIONS on the side and somebody else has scratched it out."],
          ['ruth', "Grace made the dance team on Friday. Halloween was Sunday. Monday morning a boy finds her in bed in a coma. No drugs in her blood, not a mark on her. And eight girls who all stayed in and watched movies and can't agree on which movie."],
          { choice: [{ t: "I'm in.", rel: { ruth: 1 } }, { t: 'Why me?', then: [['ruth', "Because you don't know who matters yet. That makes you dangerous."]] }] }
        ] },
        { type: 'photo', targets: [{ x: 0, y: 3.2, z: 26, label: 'the statue of St. Mark' }], text: 'Press C for the camcorder. Film the statue of St. Mark.' },
        { type: 'talk', npc: 'lisbeth', text: "Lisbeth Anderson's on the quad. Her brother found Grace.", dlg: [
          ['lisbeth', "Leo and Grace were going out. In secret. That's why he was at the window." ], ['narr', "She says it straight into the lens. She's the only person all day who hasn't looked away from it."],
          { choice: [{ t: 'Did anyone else know?', rel: { lisbeth: -1 }, then: [['lisbeth', "It was a secret. That's what a secret is."]] }, { t: "That must be hard on him.", rel: { lisbeth: 1 }, then: [['lisbeth', "...Yeah. It is."], ['narr', 'She blinks, that time.']] }] }
        ] },
        { type: 'talk', npc: 'catherine', text: 'Her mother is outside the chapel, furious', dlg: [
          ['catherine', "That priest had my boy in a room for two hours! Asking him about his urges! You put that in your newspaper." ], ['catherine', "My son is a good Christian boy and that girl was no kind of saint."], ['narr', "It's on tape. By Wednesday everybody in school will know there's a drawing."] ] }
      ], end: 'You play it back at home. Behind Lisbeth, at the far side of the quad, a girl in white is standing completely still. There was nobody there. You had been looking right at it.' },
    { title: 'Agnus Dei', date: [11, 8], blurb: "Yesterday at Mass, Elise Zakaria fell down screaming that she could see Grace. Anya Butler says so too. Ruth has a theory: it shows up on tape.", hour: 18.2, spawn: [0, 40, Math.PI], anomalies: true, dread: .05,
      cast: N => { put(N.ruth, SPOT.hallSteps); put(N.leo, [-14.6, -40.6, 0]); put(N.elise, SPOT.chapelSteps); },
      obj: [
        { type: 'photo', anomalies: true, targets: [{ x: 70, y: 2.6, z: 57.85, label: 'the figure on the bleachers' }, { x: -44.9, y: 11.2, z: 0, label: 'the chapel window' }, { x: 0, y: .8, z: 0, label: 'the fountain' }], text: 'Film what other people say they see. Use the camcorder.' },
        { type: 'talk', npc: 'elise', text: 'Interview Elise by the chapel', dlg: [
          ['elise', "Are you recording?"], { choice: [{ t: 'Yes.', rel: { elise: 1 }, then: [['elise', "Good. I saw Grace Franklin with the Devil. That's F-R-A-N-K..."], ['narr', "She's enjoying it. Then you turn the little screen round and show her the bleachers."]] }, { t: 'No.', rel: { elise: -1 }, then: [['elise', "The red light's on, sweetheart."], ['narr', 'You show her the bleachers.']] }] },
          ['elise', "...That's not funny. Who is that? Who did that?"], ['narr', 'She was lying. You were sure of it. And now neither of you is sure of anything.']
        ] },
        { type: 'talk', npc: 'leo', text: 'Leo Anderson is hiding in the main hall', dlg: [
          ['leo', "It's a painting. Look, it's on the wall in 102. Zurbarán. The lamb of God. It's tied up, and it isn't even struggling. I just gave it her face."], ['leo', "I climbed in to say sorry. I thought she was asleep. She had her shoes off, and they were lined up. Grace never lined her shoes up."],
          { choice: [{ t: 'Somebody put her to bed.', flag: 'shoes', then: [['leo', '...Yeah. Yeah. Why hasn\'t anyone else said that?']] }, { t: 'Were you her boyfriend?', then: [['leo', "I'd have liked to be asked."]] }] }
        ] },
        { type: 'interact', place: () => ({ x: -12.6, z: -53.2, r: 3 }), label: 'Look at the painting', text: 'Find the painting in Room 102', dlg: [['narr', 'AGNUS DEI, c. 1635. A lamb on a grey slab with its feet bound. The horns are just beginning. It looks asleep.'], ['narr', "In the viewfinder its eyes are open."]] }
      ], end: "Ruth watches the tape twice and turns the lights on. \"We're not printing that,\" she says. \"I don't believe it, and I'm looking at it.\"" },
    { title: 'Miracles', date: [11, 21], blurb: "Grace came home still sleeping. Then a girl's leg healed overnight, and Coach Miller had her baby early and swears Grace saved it. Now there are strangers on Maple Row with candles.", hour: 17.6, spawn: [-186, 140, -Math.PI / 2], dread: .05,
      cast: N => { pilgrims(N); put(N.theresa, SPOT.franklinDoor); put(N.michael, SPOT.franklin); N.coach.place(-196.4, 148.2, -1.2); N.maddie.place(-199.6, 147.4, .6); put(N.father, [-200.2, 157.8, Math.PI]); },
      obj: [
        { type: 'talkN', npcs: ['coach', 'maddie'], text: "Interview the pilgrims on the Franklins' lawn", dlgs: {
          coach: [['coach', "Seven weeks early. They told me to prepare myself. I had one hand on that girl's blanket and I heard him cry."], ['coach', "I coach dance. I believe in stretching. You tell me what that was."], { choice: [{ t: 'Luck?', then: [['coach', "I hope you never need any."]] }, { t: 'What did you name him?', then: [['coach', "Frank."]] }] }],
          maddie: [['maddie', "It was broken, and then it wasn't. And then I fell at regionals, because she was there, at the top of the lift, right in front of my face."], ['maddie', "I quit. I'm going to tell Father Franklin something, and then I'm going to eat a sandwich."], { choice: [{ t: 'Tell me first?', then: [['maddie', "It wasn't movies. We weren't watching movies. Go and look at the old convent."]] }, { t: 'Are you okay?', then: [['maddie', "Nobody's asked me that on camera."], ['maddie', "It wasn't movies, okay? Go and look at the old convent."]] }] }]
        } },
        { type: 'talk', npc: 'theresa', text: "Grace's mother is at the door", dlg: [
          ['theresa', "I wasn't here. Put that in. I was two states away, and I found out on an answering machine. I came back when she did."], ['theresa', "They leave crutches on my steps. I have eleven crutches. I just want her to complain about my cooking."],
          { choice: [{ t: 'Turn the camera off.', rel: { ruth: -1 }, flag: 'offCamera', then: [['theresa', "Thank you. Go in, then. Say hello to her. Say it like she's awake."]] }, { t: 'May I film her?', rel: { ruth: 1 }, then: [['theresa', "Everybody else has."]] }] }
        ] },
        { type: 'interact', place: bed, label: 'Say hello to Grace', text: 'Go in and see her', dlg: [['me', 'Hi, Grace. I\'m new.'], ['narr', "The machine ticks. She smells of roses, and nobody has brought roses. Through the wall you can hear forty people saying the same words slightly out of time."], ['narr', "Her finger moves. Once. On the tape, afterwards, it's moving the whole time."]] },
        { type: 'talk', npc: 'father', text: "Her uncle doesn't want a story", dlg: [
          ['father', "The bishop is sending someone. There is a word they use, and it begins with S. I baptised her. She bit me."],
          { choice: [{ t: 'Do you believe it, Father?', then: [['father', "I believe someone put her in that bed. I would like to know who, before we build a church on it."]] }, { t: 'What if it really is a miracle?', then: [['father', "Then I shall be the first to apologise to God. He's used to it."]] }] }
        ] }
      ], end: "Ruth's headline is IS GRACE FRANKLIN A SAINT? You keep thinking about the shoes." },
    { title: "The Devil's House", date: [11, 27], blurb: "Everyone's at the ball. The old convent is past the trail, and Mr. Pruitt patrols after ten.", hour: 23.0, spawn: [-45, 92, Math.PI], dread: .12,
      cast: N => { put(N.ruth, SPOT.booth, { sit: true, y: .06 }); pilgrims(N); put(N.father, SPOT.bedside); N.anya.place(-203.4, 153.4, Math.PI); N.elise.place(-201.6, 152.6, 0); N.lisbeth.place(-199.4, 154.8, Math.PI); },
      obj: [
        { type: 'goto', place: () => P.trailhead, text: 'Sneak onto the trail behind the main hall' },
        { type: 'goto', place: () => P.clearing, text: "Find the Devil's House" },
        { type: 'collect', items: RIBBONS, label: 'Take the red ribbon', text: "Collect what they left: the Lions' ribbons" },
        { type: 'interact', place: () => ({ ...P.altar, r: 3 }), label: 'Search the altar', text: 'Search the altar', dlg: [['narr', "Candle wax. A mint tin, empty. A Polaroid: eight girls, laughing. One's on her back on the altar in white with her arms out, and a girl with a paper halo is standing at the edge of the frame."], ['narr', "LIONS INITIATION. 10/31/04. OUR SECRET. Everyone's signed it."]] },
        { type: 'vision', place: () => P.clearing, text: 'Film it all', after: "On the little screen the fire's lit and they're all here. One by one they turn round and look at you. Grace is last. She puts a finger to her lips." },
        { type: 'talk', npc: 'ruth', text: "Meet Ruth at Dale's. It's open late.", dlg: [
          ['ruth', "Anya Butler's on the Franklins' lawn right now, confessing to about five hundred people. So we've been scooped by God."], ['ruth', "But we've got the photo. We've got who, and where, and what was in the tin. Print goes at seven. What are we?"],
          { choice: [{ t: 'A newspaper. Print all of it.', end: 'publish' }, { t: "People. Burn the photo.", end: 'bury' }, { t: 'Take it to Father Franklin. Now.', end: 'church' }] }
        ] }
      ] }
  ]
};
const wakes = "Inside, a moth comes down off the lamp and settles on Grace Franklin's face. Her eyes open. The whole street goes quiet, and stays quiet, and in the quiet she says, quite clearly, as if someone had asked:\n\n\"I'm God.\"";
const ENDINGS = {
  anya: {
    truth: ['Coming Out', () => `You say it to Grace, and then you go outside and say it to everyone: the pill, the car, the bed, and Elise's name. ${(Game.rel.elise || 0) >= 1 ? 'She pushes through to the front of the crowd. She doesn\'t say anything. She stands where you can see her.' : 'She\'s at the back, by the road. She doesn\'t come closer. She doesn\'t leave.'}\n\n${wakes}`],
    blame: ['The Captain', () => "By morning it's Lisbeth's story: Lisbeth's idea, Lisbeth's hands. It works. It always works. The Lions leave for nationals with one spot empty, and you're counting them onto the bus when you get to six. You count again. In the back row, in white, somebody holds up her hand: here."],
    silence: ['The Quiet', () => `You go out by the back door and nobody sees you. ${wakes}\n\nThen she turns her head, on the pillow, towards the wall. Towards the street. Towards exactly where you're standing.`]
  },
  elise: {
    truth: ['The Witness', () => `It's about thirty feet, across wet grass, in front of everyone you've ever met. You take her hand and it's freezing, and she laughs out loud.\n\n${wakes}`],
    alone: ['The Outsider', () => `You love her. It turns out that isn't the same as walking up there. You stand by the road and listen to her say your name. ${wakes}`],
    quit: ['The Liar', () => `"I made it up," you say. "The fit. The Devil. I made up all of it." Somebody laughs. Somebody says, "No you didn't, honey," quite kindly, and pats your arm. They don't let you take it back.\n\n${wakes}`]
  },
  lisbeth: {
    confess: ['The Body', () => `He asks if you'd like to tell her yourself. So you kneel down by the bed and say it to Grace: I left you. I wanted your jacket. I'm sorry. ${(Game.rel.father || 0) >= 1 ? 'Father Franklin puts his hand on your head, the way your dad used to, and it doesn\'t burn.' : 'Nobody forgives you. But nobody stops you talking, either.'}\n\n${wakes}`],
    pact: ['The Miracle', () => `You walk out onto the porch, and they reach for you. Hands on your sleeves, your hair, the gold letters on your back. You lift your arms like he used to. ${wakes}\n\nAnd she's looking at you. Not grateful. More like someone who's found out who's been sitting in her chair.`],
    blame: ['The Daughter', () => `He makes you cocoa in his brother's kitchen, at midnight, with four hundred people singing outside. You tell him about the tape. You tell him about the snake, and your dad's face, turning. He says: you were a child. He says it three times before you hear it.\n\n${wakes}`]
  },
  steven: {
    stay: ['The Good Guy', () => `You're so angry you can hardly see. But she's up there on her own, and you said you'd be her escort. You stand next to her until she's finished. Then you give her back her flower and go and find Tyler.\n\n${wakes}`],
    know: ['The Vigil', () => `You pull up the chair. You tell her about your car: tape deck, bad heater, that you're sorry about the ride. ${wakes}\n\nYou're the first person she sees. "Oh," says Grace. "You were asleep."`],
    home: ['The Drive', () => "You drive home. Seat back where you like it, windows down. Behind you, all of Maple Row goes suddenly silent, and you don't turn round to see why. You've got your night back. It was nothing. You slept right through it. At the lights you look in the mirror, and the back seat's empty, and you miss her."]
  },
  custom: {
    publish: ['The Story', () => "LIONS LIED. It sells out by first period. By noon there are news vans on Maple Row, and by three the photo's on television with the faces blurred, all except one. Grace woke at midnight, after you went to press. Nobody will ever read the paper that has her in it. In the photo, now, her eyes are open."],
    bury: ['The Kindness', () => "It takes three of Dale's matches. The faces go first. Ruth runs a piece about nationals. On Monday Anya Butler nods to you in the hallway, which from her is practically a medal. The tape's still in your drawer. Some nights you hear it rewinding itself."],
    church: ['The Archive', () => `You run all the way down Maple Row with it inside your coat. He looks at the photograph for a long time: his niece on an altar, laughing. "She looks happy," he says. "I'd been so afraid that she wasn't happy."\n\n${wakes}\n\nYou've got it on tape. You've never played it back.`]
  }
};

/* ============================== chatter (free roam) ============================== */
const CHAT = {
  anya: { elise: ['Not here, Lise. People are looking.', 'Did you tell Leo anything? Anything at all?', "I did see her. I know you think I was playing along."], steven: ["Hey. I can't really talk right now.", "Dale's later? Maybe. I'll see.", "Why are you asking about your car again?"], lisbeth: ['Movies. We watched movies. Say it.', "Don't go to that house. People will ask why.", "You wanted the spot. You've got it. Dance like it."], custom: ["You're the transfer with the camera. Point it somewhere else.", "We stayed in and watched movies. No comment.", "Welcome to St. Mark's. Stay out of the woods. That's the whole orientation."] },
  elise: { anya: ['Hi, Captain.', "You can look at me, you know. It won't kill you.", "Whose idea was Lisbeth? Honestly?"], steven: ["Steven. Hi. She's not with me, if that's what you're asking.", "You're a nice guy. That's honestly the worst part."], lisbeth: ["You and Anya have been whispering a lot.", "I'm studying with your brother, by the way. He's sweet. He talks."], custom: ['Do I look like I faked it?', "If you're filming, get my good side."] },
  lisbeth: { anya: ['I said it exactly the way we said.', "You look tired. You should let me help more."], elise: ["Leo says you're a good student. I said, of what?", "Do you ever see her? Never mind."], steven: ["Hi, Steven. How's the car?", "You look tired. Everyone looks tired."], custom: ["I'm new too. It doesn't get easier. You just get better at it.", "West Virginia. Yes, we have shoes."] },
  steven: { anya: ["There you are. You look like you didn't sleep.", "I'm not mad. I just want to know what's going on."], elise: ["Hey, Elise. Is Anya mad at me? You'd tell me, right?", 'You guys are freaking everybody out. You know that?'], lisbeth: ["New girl. Were you there on Halloween? I honestly can't remember.", "Anya talks to you more than me lately."], custom: ["New kid! You play anything? We need a kicker.", "I don't remember Halloween. Quote me."] },
  tyler: { any: ["I don't sell anything. I've never sold anything. Who's asking?", "Steven was out cold in my truck. All night. I'd swear to it.", 'Is it hot out here or did I do something stupid again?'] },
  father: { any: ["She's my brother's girl. I baptised her. She bit me.", 'Fear makes liars of good people. Grief does the rest.', 'There were no drugs in her blood. I find that I was hoping there would be.'] },
  coach: { anya: ['Captain. Sleep tonight. That is an order. One of us should.'], elise: ["Elise. If you need a week off, take a week off."], lisbeth: ["It's Grace's spot, Anderson. You're keeping it warm."], any: ["I'm pregnant, not deaf. I can hear them whispering.", "Regionals on the twentieth. I'd like to have my team back by then."] },
  ruth: { custom: ['Tape. Quotes. Truth. In that order.', "If anyone asks, the camcorder is for the yearbook."], any: ["The Herald doesn't print rumors. We print sources who have rumors.", "Eight girls, one movie night, and nobody can name the movie."] },
  dale: { any: ["Kitchen's open till two. Fries are always on.", "No Lions in here on Halloween. First year ever. I'd bought candy.", "Sit anywhere. Not the corner booth. That's Grace's."] },
  pruitt: { any: ['After ten, these grounds are closed. I mean that.', "Kids have been going out to that old convent since I was one. Devil's House. The nuns would've hated that."] },
  catherine: { lisbeth: ["You're late. Who drove you?", "Don't you take that tone. Your father can hear you.", "I found a jacket under your bed."], any: ["That priest had my boy in a room for two hours.", "We had a proper church, back home. You could feel Him in it.", "That girl's not sleeping. I've seen sleeping."] },
  leo: { lisbeth: ["Why did you tell them I was her boyfriend?", "Mom's watching the tape again."], any: ["I was helping her with trig. That's all it was.", "Her shoes were lined up. She never lined them up.", "Have you seen the Zurbarán in 102? You should look at it. It's just lying there."] },
  michael: { anya: ["You picked her. She ran all the way home to tell me.", "Grace thought the world of you. I hope you know that."], any: ["I was on nights. I got in at seven. There was a boy in her window and an ambulance in the yard.", "My brother asks questions. I just sit with her.", "People keep leaving candles. I'm scared to death of a fire."] },
  theresa: { elise: ["You're the one who saw her. Did she look warm enough?"], any: ["I should have been here. You can print that.", "Eleven crutches. What am I supposed to do with eleven crutches?", "She'd hate this. She'd love it, and then she'd hate it."] },
  dancer: { anya: ["Captain. We're still saying movies, right?", "I keep dreaming about the Devil's House.", "Brit saw her. In our bathroom. We both did."], elise: ["What was it like? Seeing her?", "You shouldn't be here. Lisbeth says."], lisbeth: ["Would you pray for my ankle? It's just, it's sore.", "How did you know about that? I never told anyone that."], steven: ["Steven! Tell Anya we need her.", "Hi Steven. Bye Steven."], custom: ["We're not allowed to talk to the Herald.", "We watched movies. Um. The Notebook. The Ring? One of those."] },
  student: { anya: ['Captain! Is it true you saw her?', 'Go Lions, I guess.'], elise: ["That's her. She fell down in Mass. She was talking backwards.", "Can you ask Grace about my SATs?", 'Witch. ...Sorry. Benji dared me.'], lisbeth: ["You're the one who got Grace's spot, right?", 'Your brother drew that picture. Oh my God.', "My cousin says you did something to Maddie's leg."], steven: ['Hey, twelve.', 'Dude. Your girlfriend saw the Devil.', "You put that kid in the fountain? Harsh. Funny, but harsh."], custom: ["You're the new kid, right? Pick a side fast.", 'Herald? Nobody reads the Herald.', "Rule one at St. Mark's: the woods are off limits. Rule two: everyone goes anyway."] }
};
