
/* ============================== words: who says what, when (free roam, bonds, phone, radio) ============================== */
// Everything here is data. Lines use {name} for the player's name. "roles" limits a topic to some playable characters.

// people you can get close to. romance: which player characters this person might fall for
const PEOPLE = {
  anya: { romance: ['elise', 'steven', 'custom'], home: 'quad' },
  elise: { romance: ['anya', 'custom'], home: 'chapel' },
  steven: { romance: ['anya', 'lisbeth', 'custom'], home: 'lot' },
  lisbeth: { romance: ['steven', 'custom'], home: 'bleachers' },
  tyler: { romance: ['lisbeth', 'custom'], home: 'lot' },
  father: {}, coach: {}, maddie: {}, bailey: {}, brit: {}, catherine: {}, leo: {}, michael: {}, theresa: {}, ruth: {}, dale: {}, pruitt: {}
};
const PHONEBOOK = ['anya', 'elise', 'steven', 'lisbeth', 'tyler', 'maddie', 'bailey', 'ruth', 'dale', 'leo', 'father'];

// pairs between characters: your choices move them. The journal shows the web.
const PAIR_INIT = { 'anya-steven': 'together', 'anya-elise': 'secret', 'anya-lisbeth': 'pact', 'steven-tyler': 'brothers', 'bailey-brit': 'twins' };
const PAIR_TEXT = {
  'anya-steven': { together: 'Together. Barely.', honest: 'Together, and honest for once', strained: 'Strained', over: 'Broken up' },
  'anya-elise': { secret: 'A secret nobody says out loud', close: 'Closer than they let anyone see', open: 'Out in the open', over: 'Over before it started' },
  'anya-lisbeth': { pact: 'Bound by the story', broken: 'The pact is broken' },
  'steven-tyler': { brothers: 'Brothers since second grade', fight: 'Not speaking' },
  'bailey-brit': { twins: 'Finish each other’s sentences', split: 'Not finishing anything' }
};
const PAIR_NAMES = { 'anya-steven': ['Anya', 'Steven'], 'anya-elise': ['Anya', 'Elise'], 'anya-lisbeth': ['Anya', 'Lisbeth'], 'steven-tyler': ['Steven', 'Tyler'], 'bailey-brit': ['Bailey', 'Brit'] };

/* ---------- topics: unlock as people warm up to you; each one is a real conversation, once ---------- */
const TOPICS = {
  anya: [
    { id: 'a_cap', label: 'Ask how she’s holding up', a: -100, roles: ['elise', 'lisbeth', 'steven', 'custom'], lines: [['anya', "I'm fine. I'm the captain. Captains are fine."], ['anya', "Coach calls me at home now. Every night. 'Just checking in.' Like I'm the one in the hospital."]],
      choice: [{ t: "You don't have to be fine with me.", bond: { anya: 6 }, then: [['anya', '...Okay. Then I am so tired I could sleep for a year.']] }, { t: 'The team needs you fine.', bond: { anya: 2 }, then: [['anya', 'See? You get it.']] }] },
    { id: 'a_grace', label: 'Ask about Grace', a: 10, roles: ['elise', 'lisbeth', 'custom'], lines: [['anya', "Grace wanted it so bad. The spot. Us. She practised the routine in the parking lot during lunch."], ['anya', "I picked her. Not Coach. Me. I told everyone she earned it."]],
      choice: [{ t: 'Then you know it isn’t your fault she fell.', bond: { anya: 5 }, then: [['anya', "You weren't there. Don't tell me what's my fault."], ['narr', 'But she lets you stand next to her a little longer.']] }, { t: 'Why did you take her into the woods, then?', bond: { anya: -4 }, then: [['anya', 'Because that is what we do. That is what was done to me.']] }] },
    { id: 'a_elise', label: 'Bring up Elise', a: 20, roles: ['steven', 'custom', 'lisbeth'], lines: [['anya', "What about her?"], ['me', 'People notice how you two look at each other.'], ['anya', '...People should mind their business.']],
      choice: [{ t: 'Whoever you love, I’m not going anywhere.', bond: { anya: 8 }, pair: { 'anya-elise': 'close' }, then: [['narr', "She looks at you for a long time. She doesn't say thank you. She doesn't have to."]] }, { t: 'Steven deserves to know.', bond: { anya: -6 }, pair: { 'anya-steven': 'strained' }, then: [['anya', "Then you tell him. Watch what it does to him."]] }] },
    { id: 'a_steven', label: 'Ask about Steven', a: 0, roles: ['elise'], lines: [['anya', "Steven is easy. Steven is the easiest thing in my life. Everybody loves Steven."], ['anya', "That's the problem, isn't it."]],
      choice: [{ t: 'You could just tell him the truth.', bond: { anya: 3 }, pair: { 'anya-steven': 'honest' }, then: [['anya', 'Which one? There are about four.']] }, { t: 'Then stay with him. I mean it.', bond: { anya: -3 }, romance: { anya: -6 }, then: [['anya', "Don't do that. Don't be noble at me, Elise."]] }] },
    { id: 'a_us', label: 'Talk about the two of you', a: 30, roles: ['elise'], lines: [['anya', "Not here."], ['me', "Then where, Anya? The boathouse? Your car with the radio up?"], ['anya', "...Anywhere nobody's looking."]],
      choice: [{ t: 'I’m done hiding.', romance: { anya: 10 }, bond: { anya: 2 }, pair: { 'anya-elise': 'close' }, then: [['anya', "You say that like it costs nothing."], ['narr', 'She reaches for your sleeve, then remembers where she is.']] }, { t: 'Then we keep hiding. For now.', romance: { anya: 4 }, then: [['anya', 'For now.']] }] },
    { id: 'a_boyfriend', label: 'Tell her you miss her', a: 15, roles: ['steven'], lines: [['me', "I miss you. And you're standing right there."], ['anya', "Steven..."], ['anya', "I miss me too."]],
      choice: [{ t: 'Let me in. Whatever it is.', romance: { anya: 8 }, bond: { anya: 4 }, then: [['anya', 'Saturday. Dale’s. Just us. I’ll try.']] }, { t: 'Is there someone else?', bond: { anya: -5 }, pair: { 'anya-steven': 'strained' }, then: [['anya', "Why would you even ask me that?"], ['narr', 'She asks it too fast.']] }] },
    { id: 'a_pact', label: 'Check the story is holding', a: -100, roles: ['lisbeth'], lines: [['anya', 'Police came to Coach today. She gave them the list. Our names are on it.'], ['anya', 'We say it the same way. Party. Pills. Nobody saw. Every time.']],
      choice: [{ t: 'Every time.', bond: { anya: 6 }, then: [['anya', 'Good girl.'], ['narr', 'It is the first time she has sounded like your friend.']] }, { t: "I can't keep saying it.", bond: { anya: -6 }, pair: { 'anya-lisbeth': 'broken' }, then: [['anya', "Then you'd better start, because they'll believe the new girl did it."]] }] }
  ],
  elise: [
    { id: 'e_see', label: 'Ask what she’s been seeing', a: -100, roles: ['anya', 'lisbeth', 'steven', 'custom'], lines: [['elise', 'Grace. White dress. Barefoot, which is the part that gets me. It’s October.'], ['elise', 'She stands at the edge of things. Yards. Parking lots. The tree line behind the gym.']],
      choice: [{ t: 'I believe you.', bond: { elise: 7 }, then: [['elise', "...You're the first person who's said that like they meant it."]] }, { t: 'Grief does weird things.', bond: { elise: -2 }, then: [['elise', 'Grief. Sure. Grief that shows up on your security camera.']] }] },
    { id: 'e_camera', label: 'Ask about the camera', a: 15, roles: ['anya', 'custom', 'steven'], lines: [['elise', "My dad put a camera on the porch after Halloween. For 'peace of mind.'"], ['elise', "Three nights in a row at 3:13 there's a girl on the lawn. He says it's a raccoon with a weird shape."]],
      choice: [{ t: 'Show me the tape sometime.', bond: { elise: 5 }, flag: 'eliseTape', then: [['elise', "Sometime. When I can watch it without throwing up."]] }, { t: 'Your dad might be right.', bond: { elise: -3 }, then: [['elise', 'Raccoons don’t wave.']] }] },
    { id: 'e_anya', label: 'Ask about Anya', a: 10, roles: ['lisbeth', 'steven', 'custom'], lines: [['elise', "Anya and I have been friends since we were nine. She taught me to do a split and how to lie to my mom in the same week."], ['elise', "She's the bravest person I know about everything except one thing."]],
      choice: [{ t: 'You love her.', bond: { elise: 6 }, then: [['elise', '...'], ['elise', "Don't. Not here. But yeah."]] }, { t: "She doesn't deserve you.", bond: { elise: 2 }, then: [['elise', 'Probably not. Doesn’t change anything.']] }] },
    { id: 'e_us', label: 'Talk about the two of you', a: 25, roles: ['anya'], lines: [['elise', "Are we going to talk about it, or are we going to keep doing the thing where we almost talk about it?"]],
      choice: [{ t: 'I think about you all the time.', romance: { elise: 12 }, bond: { elise: 4 }, pair: { 'anya-elise': 'close' }, then: [['elise', "Oh."], ['elise', "Okay. Okay. That's... say it again sometime when there aren't sophomores watching."]] }, { t: "I'm with Steven, Elise.", romance: { elise: -8 }, bond: { elise: -4 }, then: [['elise', "I know. Everybody knows. That's why it's funny that you keep saying it."]] }] },
    { id: 'e_steven', label: 'Talk to her about Anya', a: 20, roles: ['steven'], lines: [['elise', "If you're asking me whether something's going on with Anya: something is always going on with Anya."], ['elise', "Just don't make her choose between versions of herself. She'll pick the one that hurts the least, and it won't be you."]],
      choice: [{ t: 'Is she with you?', bond: { elise: 3 }, pair: { 'anya-steven': 'strained' }, then: [['elise', "She's with herself, barely. Ask her. Kindly."]] }, { t: 'Thanks, Elise. Really.', bond: { elise: 6 }, then: [['elise', "You're a good one, Steven. It's actually annoying."]] }] }
  ],
  steven: [
    { id: 's_night', label: 'Ask what he remembers', a: -100, roles: ['anya', 'elise', 'lisbeth', 'custom'], lines: [['steven', "Ten o'clock. Tyler's couch. A red cup. Then it's morning and my phone has eleven missed calls from Anya."], ['steven', "Eleven. She never calls twice."]],
      choice: [{ t: 'You were asleep. You didn’t do anything.', bond: { steven: 6 }, then: [['steven', "Yeah? Then why does everybody look at me like I did?"]] }, { t: 'Ask Anya about the calls.', bond: { steven: 2 }, pair: { 'anya-steven': 'strained' }, then: [['steven', "I did. She said she pocket-dialed. Eleven times."]] }] },
    { id: 's_anya', label: 'Ask about Anya', a: 10, roles: ['elise', 'lisbeth', 'custom'], lines: [['steven', "She's like a fist lately. Even when she laughs."], ['steven', "I keep thinking if I'm just patient enough she'll come back. Is that dumb?"]],
      choice: [{ t: "It's not dumb. It's kind.", bond: { steven: 6 }, then: [['steven', 'Kind. Yeah. Kind guys finish... wherever.']] }, { t: 'Maybe stop waiting.', bond: { steven: 1 }, pair: { 'anya-steven': 'strained' }, then: [['steven', "...You know something."], ['narr', 'He doesn’t ask what.']] }] },
    { id: 's_girl', label: 'Talk about the two of you', a: 25, roles: ['anya'], lines: [['steven', "Can I say something without you getting mad?"], ['steven', "I don't care what happened in the woods. I care that you won't look at me."]],
      choice: [{ t: 'I’m looking at you now.', romance: { steven: 10 }, bond: { steven: 4 }, pair: { 'anya-steven': 'honest' }, then: [['steven', '...Hi.'], ['narr', 'He grins like it’s the first day of junior year.']] }, { t: "You'd care. Trust me.", romance: { steven: -4 }, then: [['steven', 'Try me sometime.']] }] },
    { id: 's_lis', label: 'Ask him to the game', a: 20, roles: ['lisbeth'], lines: [['steven', "Lisbeth, right? New girl. You're dancing Friday."], ['me', "Are you coming? To watch, I mean."], ['steven', "I'm playing, so... yeah. Pretty much have to."]],
      choice: [{ t: 'Watch for me at halftime.', romance: { steven: 8 }, pair: { 'anya-steven': 'strained' }, then: [['steven', "I'll... yeah. Okay. I will."], ['narr', 'He looks over his shoulder, like Anya might be standing there.']] }, { t: 'Good luck Friday.', bond: { steven: 3 }, then: [['steven', 'You too. Don’t let them haze you. Seriously.']] }] }
  ],
  lisbeth: [
    { id: 'l_wv', label: 'Ask about West Virginia', a: -100, roles: ['anya', 'elise', 'steven', 'custom'], lines: [['lisbeth', 'We had a creek behind the house. My dad used to say you could hear God in it if you were quiet enough.'], ['lisbeth', "He died in April. I haven't heard anything since."]],
      choice: [{ t: "I'm sorry. Really.", bond: { lisbeth: 7 }, then: [['lisbeth', 'Thanks. Nobody here says it. They just look at my mom like she’s contagious.']] }, { t: 'Everett has creeks.', bond: { lisbeth: 3 }, then: [['lisbeth', 'Ha. Yeah. Maybe I’ll try one.']] }] },
    { id: 'l_spot', label: 'Ask about the spot', a: 10, roles: ['elise', 'steven', 'custom'], lines: [['lisbeth', "I lost tryouts by one point. Grace beat me fair."], ['lisbeth', "Then she fell, and Coach put me in, and everybody thinks I wanted it like that."]],
      choice: [{ t: 'Nobody thinks that.', bond: { lisbeth: 4 }, then: [['lisbeth', 'Everybody thinks that. Including me, some nights.']] }, { t: 'Did you?', bond: { lisbeth: -3 }, then: [['lisbeth', '...Not like that. Never like that.']] }] },
    { id: 'l_leo', label: 'Ask about her brother', a: 15, roles: ['anya', 'elise', 'steven', 'custom'], lines: [['lisbeth', "Leo's convinced our house is haunted. He leaves the walkie on all night in case Dad calls."], ['lisbeth', "Sometimes it crackles. I tell him it's truckers on Route 9."]],
      choice: [{ t: 'Maybe it is truckers.', bond: { lisbeth: 3 }, then: [['lisbeth', 'Sure. Truckers who know his name.']] }, { t: "I'll hang out with him sometime.", bond: { lisbeth: 6, leo: 6 }, then: [['lisbeth', 'He would lose his mind. Do it.']] }] },
    { id: 'l_ty', label: 'Talk to her about Tyler', a: 15, roles: ['custom', 'elise'], lines: [['lisbeth', "Tyler keeps offering me rides. Like, every day. I live four blocks from school."], ['lisbeth', "...I've said yes twice."]],
      choice: [{ t: 'He likes you.', bond: { lisbeth: 4, tyler: 3 }, then: [['lisbeth', "He likes everybody. That's his whole deal."]] }, { t: 'Careful. He talks.', bond: { lisbeth: 2 }, then: [['lisbeth', 'Everybody here talks.']] }] }
  ],
  tyler: [
    { id: 't_party', label: 'Ask about the party', a: -100, lines: [['tyler', "My mom thinks I threw a 'small get-together.' There were sixty people. I found a retainer in the fish tank."], ['tyler', "And then Grace. And then cops. It was a whole arc."]],
      choice: [{ t: 'Did you see what Grace took?', bond: { tyler: 2 }, then: [['tyler', 'No. Swear to God. The girls left at ten. I was cleaning up puke by ten-oh-five.']] }, { t: "It's not your fault, man.", bond: { tyler: 6 }, then: [['tyler', "My house, my fault. That's how my dad sees it anyway."]] }] },
    { id: 't_steve', label: 'Ask about Steven', a: 5, roles: ['anya', 'elise', 'lisbeth', 'custom'], lines: [['tyler', "Steve's been weird. Not, like, weird weird. He just stares at stuff."], ['tyler', "Last night he asked me if he'd ever hurt anybody. Like, ever."]],
      choice: [{ t: 'Keep an eye on him.', bond: { tyler: 5, steven: 2 }, then: [['tyler', 'Always do. That’s my whole job since second grade.']] }, { t: 'Maybe he did.', bond: { tyler: -6 }, pair: { 'steven-tyler': 'fight' }, then: [['tyler', "Watch it. That's my brother you're talking about."]] }] },
    { id: 't_bro', label: 'Ask Tyler for the truth', a: 10, roles: ['steven'], lines: [['tyler', "Okay. Real talk. You didn't pass out at ten. You went out back to call Anya. You came back at like eleven-thirty soaked to the knees."], ['tyler', "I didn't say anything because you didn't remember, and I figured that was a gift."]],
      choice: [{ t: 'Soaked? From what?', flag: 'stevenLake', bond: { tyler: 4 }, then: [['tyler', "I dunno, man. The lake's the only water out back."], ['narr', 'The lake. The boathouse.']] }, { t: 'You should have told me.', bond: { tyler: -3 }, pair: { 'steven-tyler': 'fight' }, then: [['tyler', 'Yeah. Probably. Sorry.']] }] },
    { id: 't_lis', label: 'Talk to him about Lisbeth', a: 15, roles: ['lisbeth'], lines: [['tyler', "So, uh. I'm driving to Dale's later. If you wanted fries. Or a ride. Or, like, a guy to sit across from."]],
      choice: [{ t: "I'd like that.", romance: { tyler: 10 }, bond: { tyler: 4 }, then: [['tyler', "Cool. Cool cool cool. I'm gonna go be normal about this somewhere else."]] }, { t: 'Just friends, Tyler.', bond: { tyler: 2 }, then: [['tyler', 'Friends is huge. Friends is underrated.']] }] }
  ],
  father: [
    { id: 'f_faith', label: 'Ask him about faith', a: -100, lines: [['father', "People think faith is certainty. It's the opposite. It's what you do with your hands while you don't know."], ['father', 'Right now I light candles. It keeps my hands busy.']],
      choice: [{ t: 'Do you believe Grace will wake up?', bond: { father: 5 }, then: [['father', 'I believe she is not alone. Some days that is enough.']] }, { t: 'Does it help?', bond: { father: 3 }, then: [['father', 'Ask me again next week.']] }] },
    { id: 'f_grace', label: 'Ask about Grace', a: 15, lines: [['father', "Grace used to ask me hard questions in religion class. 'If God sees everything, why doesn't He stop anything?'"], ['father', "I gave her a good answer. I don't remember it now."]],
      choice: [{ t: 'She looked up to you.', bond: { father: 6 }, then: [['father', 'Then I owe her the truth about that night. Whoever has it.'], ['narr', 'He doesn’t look at you when he says it. He doesn’t have to.']] }, { t: 'What would you say now?', bond: { father: 4 }, then: [['father', "That He does stop things. Usually through somebody who is scared to."]] }] }
  ],
  coach: [
    { id: 'c_team', label: 'Ask about the team', a: -100, lines: [['coach', "Sixteen girls, one routine, zero sleep. Halftime is Friday whether we're ready or not."], ['coach', "Grace's mom asked me to keep the spot open. I can't. The show is the only normal thing these girls have left."]],
      choice: [{ t: "You're doing your best.", bond: { coach: 5 }, then: [['coach', 'My best got a fifteen-year-old into the woods. So.']] }, { t: 'The show matters more than the spot.', bond: { coach: 2 }, then: [['coach', 'Say that to Theresa Franklin. I couldn’t.']] }] },
    { id: 'c_list', label: 'Ask about the police list', a: 15, lines: [['coach', "They asked me who was at that party. I gave them names. Every name."], ['coach', "I could've left some off. I didn't. That's the job."]],
      choice: [{ t: 'Was my name on it?', bond: { coach: 2 }, then: [['coach', "Everyone's name was on it. Even mine. I was the one who said they could have Friday night off."]] }, { t: 'You did the right thing.', bond: { coach: 5 }, then: [['coach', 'Then why do I feel like I sold them out?']] }] }
  ],
  maddie: [
    { id: 'm_mix', label: 'Ask about the halftime music', a: -100, lines: [['maddie', "I burned the halftime mix. Twelve versions. Coach hated eleven of them."], ['maddie', "Grace picked the song. I can't change it. I tried and my hands wouldn't."]],
      choice: [{ t: 'Keep it. Dance it for her.', bond: { maddie: 6 }, then: [['maddie', 'Yeah. Yeah, okay. For her.']] }, { t: "It's just a song.", bond: { maddie: -3 }, then: [['maddie', "Nothing's just anything anymore."]] }] }
  ],
  bailey: [
    { id: 'b_twin', label: 'Ask about Brit', a: -100, lines: [['bailey', "Brit won't sleep in our room since Halloween. She sleeps on the couch with every light on."], ['bailey', "We've shared a room for sixteen years. I can hear her not sleeping from upstairs."]],
      choice: [{ t: 'Talk to her. Tonight.', bond: { bailey: 5, brit: 3 }, then: [['bailey', "You think I haven't? She says 'I'm fine' in Mom's voice."]] }, { t: 'What did she see?', bond: { bailey: 2 }, flag: 'britSaw', then: [['bailey', "Grace. Standing up. After. Brit says Grace stood up after."]] }] }
  ],
  brit: [
    { id: 'br_saw', label: 'Ask what she saw', a: 10, lines: [['brit', "Everyone was screaming. Grace was on the ground. Then she wasn't."], ['brit', "I mean she was. Her body was. But someone was standing next to it. In the same dress."]],
      choice: [{ t: 'I believe you.', bond: { brit: 7 }, then: [['brit', "Don't tell Bailey I told you. She thinks I'm going crazy. Maybe I am."]] }, { t: 'You were in shock.', bond: { brit: -2 }, then: [['brit', 'Yeah. That’s what the school counselor said too. Word for word.']] }] }
  ],
  catherine: [
    { id: 'ca_lis', label: 'Ask about Lisbeth', a: -100, roles: ['anya', 'elise', 'steven', 'custom'], lines: [['catherine', "She used to tell me everything. Boys, teachers, what she dreamed about. Now I find out about her life from the parish bulletin."], ['catherine', "Are you a friend of hers? A real one?"]],
      choice: [{ t: "I'm trying to be.", bond: { catherine: 6, lisbeth: 3 }, then: [['catherine', "Then come for dinner sometime. She smiles more when there's company."]] }, { t: "She'll come back to you.", bond: { catherine: 4 }, then: [['catherine', 'From your mouth to God’s ears.']] }] },
    { id: 'ca_mom', label: 'Talk to your mom', a: -100, roles: ['lisbeth'], lines: [['catherine', "I made the pot roast. Your father's recipe. I burned the onions the way he did, on purpose."], ['catherine', "Sit with me tonight? We don't have to talk."]],
      choice: [{ t: 'Okay, Mom. Tonight.', bond: { catherine: 8 }, then: [['narr', 'She smiles like you just handed her something heavy and warm.']] }, { t: 'I have practice.', bond: { catherine: -3 }, then: [['catherine', 'Of course. Practice.']] }] }
  ],
  leo: [
    { id: 'le_walkie', label: 'Ask about the walkie-talkie', a: -100, lines: [['leo', "It's channel nine. Dad and me used it when he was on night shift at the plant."], ['leo', "Last night someone said 'is anyone there' on channel nine. A girl."]],
      choice: [{ t: 'What did you say back?', bond: { leo: 6 }, then: [['leo', '"Over." That’s what you’re supposed to say. Over.']] }, { t: 'Probably a trucker.', bond: { leo: -2 }, then: [['leo', 'Truckers don’t cry.']] }] },
    { id: 'le_sis', label: 'Ask about his sister', a: 10, roles: ['anya', 'elise', 'steven', 'custom'], lines: [['leo', "Lisbeth used to play Mario Kart with me. Now she just practices dancing in her room with the door locked."], ['leo', "Sometimes she practices really late. Like three in the morning."]],
      choice: [{ t: 'I’ll get her to play again.', bond: { leo: 6, lisbeth: 2 }, then: [['leo', 'She’s Princess Peach. Always. It’s non-negotiable.']] }, { t: 'Three in the morning?', bond: { leo: 2 }, then: [['leo', 'Three thirteen. I checked the clock.']] }] }
  ],
  michael: [
    { id: 'mi_grace', label: 'Ask about Grace', a: -100, lines: [['michael', "She's stubborn. Gets it from her mother. Wanted that dance spot more than she's wanted anything since her first bike."], ['michael', "The doctors say keep talking. So I tell her about the Giants. She hates football."]],
      choice: [{ t: "She'd want you to keep going.", bond: { michael: 5 }, then: [['michael', "I know. I'm trying, son. Every day I'm trying."]] }, { t: 'Is there anything I can do?', bond: { michael: 6 }, then: [['michael', 'Tell the truth if you know it. That’s all. That’s everything.']] }] }
  ],
  theresa: [
    { id: 'th_grace', label: 'Ask about Grace', a: -100, lines: [['theresa', "She sang in the shower every morning. Off key. Every single morning. The house is so quiet now I can hear the fridge."], ['theresa', "Somebody gave my baby something in those woods. And everybody's eyes go to the floor when I ask."]],
      choice: [{ t: "I'm so sorry, Mrs. Franklin.", bond: { theresa: 5 }, then: [['theresa', 'Sorry is the only word anybody in this town knows.']] }, { t: "I'll find out what happened.", bond: { theresa: 8 }, then: [['theresa', "Don't promise me things. Just do them."]] }] }
  ],
  ruth: [
    { id: 'r_paper', label: 'Ask about the Herald', a: -100, lines: [['ruth', "The Herald has a readership of two hundred and nine. Two hundred if you don't count the teachers who read it to correct my grammar."], ['ruth', "This story is the first thing anyone's actually read."]],
      choice: [{ t: 'Is it worth it?', bond: { ruth: 4 }, then: [['ruth', 'Ask me after it runs. Or after I get expelled.']] }, { t: "You're good at this.", bond: { ruth: 6 }, then: [['ruth', "I know. But thank you. Put that in writing, I'll frame it."]] }] }
  ],
  dale: [
    { id: 'd_night', label: 'Ask about Halloween night', a: -100, lines: [['dale', "Half the Lions were in that corner booth till eleven. Laughing. Kids laughing like that, you remember."], ['dale', "Then at eleven-forty a girl came in alone to use the phone. Wouldn't say who she was calling. Her hands were shaking so bad she dropped the quarter twice."]],
      choice: [{ t: 'Which girl?', bond: { dale: 2 }, flag: 'daleCall', then: [['dale', "Blonde. Lions jacket. That's all I'm saying to anybody who isn't a cop."]] }, { t: 'Thanks, Dale.', bond: { dale: 4 }, then: [['dale', "Eat something. You look like a ghost yourself."]] }] }
  ],
  pruitt: [
    { id: 'p_night', label: 'Ask about Halloween night', a: -100, lines: [['pruitt', "Twenty-two years on this campus. I've seen kids do dumb things in those woods. Never seen them run out like that."], ['pruitt', "One of them was carrying a camera. Little one. The kind you keep a tape in."]],
      choice: [{ t: 'Who had the camera?', bond: { pruitt: 2 }, flag: 'pruittCam', then: [['pruitt', 'Too dark. Taller than the rest. That’s all I gave the police.']] }, { t: 'Must be hard, nights alone out here.', bond: { pruitt: 6 }, then: [['pruitt', 'Used to be peaceful. Now I keep the flashlight on even when I’m sitting down.']] }] }
  ]
};

/* ---------- flirting: tiers by how far it's gone ---------- */
const FLIRT = {
  anya: [["Is that a compliment, {name}? It sounded like a compliment.", "Careful. People will talk.", "You've got grass on your sleeve. Hold still. ...There."], ["You keep doing that. Looking at me like I'm not a disaster.", "Walk me to my car. Slowly.", "If I smile, you can't tell anyone."], ["Come here. No, closer. Okay. Stay right there.", "I picked a stupid year to start feeling things.", "If I said I'd been thinking about you all day, would that ruin it?"]],
  elise: [["Stop. I'm going to laugh in the middle of the hallway and then I'll have to explain myself.", "Smooth. Did you practise that?", "That's the nicest thing anyone's said to me since August."], ["You're kind of a lot today. I don't hate it.", "If you walk me to the chapel I'll pretend it was my idea.", "Okay, you're blushing. Now I'm blushing."], ["I'd follow you into the woods. Again. Which is saying something.", "Don't stop looking at me like that. Ever.", "I'm keeping this one. This exact moment."]],
  steven: [["Ha. Okay. That was cute. You're cute.", "You're gonna make me miss practice.", "Is it weird that I like it when you're mean to me?"], ["Ride with me. I'll even let you pick the station.", "You're the only good part of this week.", "I'd skip the game for you. Don't tell Coach."], ["I mean it. Whatever's going on. I'm here.", "Can I hold your hand? Like, right now, in public.", "You make me feel like I didn't forget anything."]],
  lisbeth: [["Oh. Um. Thank you. Nobody here says stuff like that.", "You're making fun of me. Wait. You're not?", "Back home that would've been a proposal."], ["I smile more when you're around. My mom noticed.", "Sit with me at lunch? I'll share my Fritos.", "You could walk me home. If you want. Four blocks."], ["I keep praying again. Just a little. Mostly about you.", "Stay. Five more minutes.", "I think I'm happy. Is that allowed?"]],
  tyler: [["Whoa. Okay. Saving that one for later.", "You're flirting with me? Me? Tyler Santos?", "Don't do that, I'll tell everyone, I'm not built for secrets."], ["I'd give you my jacket but it smells like the locker room. Still want it?", "Fries are on me. Forever. Lifetime fries.", "You laugh at my jokes. Nobody laughs at my jokes."], ["I've liked you since the first day. Is that dumb?", "I'm gonna be so normal about this. Watch me be so normal.", "Okay, I'm officially not okay. In a good way."]]
};

/* ---------- hangouts ---------- */
const HANGOUT_SPOTS = {
  diner: { label: "Get fries at Dale's", me: [-147.7, 158.4, Math.PI / 2, { sit: true, y: .06 }], them: [-145.5, 158.4, -Math.PI / 2, { sit: true, y: .06 }], cam: [-146.6, 2.2, 160.6], look: [-146.6, .9, 158.4], night: false },
  bleachers: { label: 'Watch the field from the bleachers', me: [72.6, 57.85, 0, { sit: true, y: 1.35 }], them: [74, 57.85, 0, { sit: true, y: 1.35 }], cam: [73.3, 2.6, 62.8], look: [73.3, 1.9, 57.85], night: true },
  dock: { label: 'Sit out on the dock', me: [56.4, -205.4, Math.PI / 2], them: [56.4, -206.8, Math.PI / 2], cam: [52.5, 2.1, -206.1], look: [57.5, 1.1, -206.1], night: true },
  chapel: { label: 'Sit on the chapel steps', me: [-44.2, -.4, Math.PI / 2], them: [-44.2, 1.6, Math.PI / 2], cam: [-38.6, 1.9, .6], look: [-44.2, 1.1, .6], night: true },
  tower: { label: 'Climb to the water tower', me: [146.4, -32.6, 2.6], them: [147.8, -33.2, 2.6], cam: [142.5, 2.2, -27.8], look: [147.1, 1.4, -33], night: true }
};
const HANGOUT_TALK = {
  any: [
    [["{them}", "This is nice. Normal. I forgot what normal was."], { choice: [{ t: 'We should do this more.', bond: 5, romance: 3 }, { t: "Normal's overrated.", bond: 3, then: [["{them}", 'Says the person who keeps asking me out for fries.']] }] }],
    [["{them}", "Can I tell you something weird? I keep counting things. Ceiling tiles. Steps. Like if I get the number right, Halloween un-happens."], { choice: [{ t: 'What number are you at?', bond: 6, then: [["{them}", 'Four hundred and twelve. Today.']] }, { t: "It's not weird.", bond: 4, romance: 2 }] }],
    [["{them}", "If you could leave Everett tomorrow, where would you go?"], { choice: [{ t: 'Somewhere with an ocean.', bond: 4, romance: 3, then: [["{them}", "Take me with you. I'm serious. I'll bring snacks."]] }, { t: "I'd stay. Somebody has to.", bond: 5, then: [["{them}", "Yeah. Somebody does."]] }] }],
    [["{them}", "Do you think we're bad people? Like, actually?"], { choice: [{ t: 'I think we did a bad thing.', bond: 5, then: [["{them}", "That's different. I think. I hope it's different."]] }, { t: "No. We're scared people.", bond: 4, romance: 2 }] }]
  ],
  anya: [[["anya", "When I was eight I wanted to be an astronaut. Then I wanted to be a Lion. Then I was one and I forgot to want anything else."], { choice: [{ t: 'What do you want now?', bond: 5, romance: 4, then: [["anya", "Honestly? This. Exactly this. Don't make it weird."]] }, { t: "You'd be a terrifying astronaut.", bond: 4, then: [["anya", "I would be the best astronaut. The moon would be so organized."]] }] }]],
  elise: [[["elise", "I used to come here and draw. Before. I'm not even good. I just like the scratching sound."], { choice: [{ t: 'Draw me something.', bond: 4, romance: 5, then: [["narr", "She draws a lopsided lion on a napkin and signs it like it's worth something. You keep it."]] }, { t: 'You should start again.', bond: 5, then: [["elise", "Maybe. When I stop drawing her face without meaning to."]] }] }]],
  steven: [[["steven", "My dad wants me to play at Syracuse. I don't even like football that much. I like the bus rides. Everyone's quiet on the way home."], { choice: [{ t: 'Then do what you like.', bond: 5, romance: 3, then: [["steven", "What, become a bus driver? ...Actually, not the worst."]] }, { t: "You're good at it, though.", bond: 3 }] }]],
  lisbeth: [[["lisbeth", "Back home we'd lie in the truck bed and count satellites. They look like stars that forgot to blink."], { choice: [{ t: 'Show me one.', bond: 4, romance: 5, then: [["narr", "She points. You both watch a little light cross the whole sky without blinking once."]] }, { t: 'You miss it.', bond: 5, then: [["lisbeth", "I miss who I was there."]] }] }]],
  tyler: [[["tyler", "Okay, don't laugh. I write songs. Bad ones. One's about Dale's fries. It's honestly my best work."], { choice: [{ t: 'Sing it.', bond: 5, romance: 4, then: [["tyler", "♪ Crinkle cut, crinkle cut, you never let me down... ♪"], ['narr', 'It is genuinely terrible. You laugh until your stomach hurts.']] }, { t: 'I knew you were deep.', bond: 4, then: [["tyler", 'Deep fried, maybe.']] }] }]]
};
// the night it tips over: shown once, when romance runs high on a night hangout
const MOMENTS = {
  anya: { anya: null, elise: [["elise", "Anya. Look at me."], ['narr', "The water slaps the dock. Nobody is watching. For once nobody is watching."], ["elise", "I'm not going to ask you to choose. I just need to know if this is real."]], steven: [["steven", "I know something's wrong. I'm not asking. I'm just... here."], ['narr', 'He takes your hand. His is warm. Yours is shaking.']] },
  elise: { anya: [["anya", "I used to think if I never said it, it wasn't true."], ["anya", "It's true, Elise. It was always true."]] },
  steven: { anya: [["anya", "Steven. Whatever you find out about me. About that night. Promise you'll let me tell you first."]], lisbeth: [["lisbeth", "This is a bad idea. You know that, right?"], ['narr', "She doesn't move away."]] },
  lisbeth: { steven: [["steven", "I keep thinking about you. And then I feel like garbage, because Anya."], ['narr', 'He is close enough that you can count his eyelashes.']], tyler: [["tyler", "Okay. Serious Tyler. This is serious Tyler."], ["tyler", "I like you. A lot. Like, write-a-song-about-it a lot."]] },
  custom: { any: [["{them}", "You're the only person in this town who doesn't want something from me."], ['narr', 'The night is very quiet. Neither of you looks away first.']] }
};

/* ---------- walking & driving together ---------- */
const BANTER = {
  any: { walk: ["Can we walk slower? My legs are still dead from practice.", "Everyone's staring. Let them stare.", "I haven't walked anywhere with anyone since Halloween.", "If Pruitt sees us after ten we're running. I'm faster than you, by the way."], drive: ["Pick a station. Not the AM one. That guy makes me sad.", "Route 9 at night always feels like the edge of the world.", "Do you even have a license? Don't answer that.", "Roll the window down. I want to feel cold."], fast: ["Slow down! I want to live to graduate!", "Okay, okay, OKAY, this is not a race!", "Jesus, {name}!"], crash: ["Are you trying to put us both in Mercy General?", "That was a mailbox. That was somebody's mailbox.", "Nobody saw that. Drive."], woods: ["I don't like it out here. Can we go back?", "Don't look at the trees. Just don't look at the trees.", "Do you hear that? ...Never mind. Never mind."], diner: ["Fries. Please. I'm begging.", "Dale always gives me extra pickles. He thinks I don't notice."], night: ["It's so quiet. Everett's always so quiet at night.", "My mom's going to kill me. Worth it."] },
  anya: { walk: ["Walk on my left. That's my good side.", "If Steven asks, we were doing a team thing.", "Coach would make us run laps for standing this close."], drive: ["Don't tell Steven I let you drive.", "Turn it up. I love this one. Don't tell anyone I love this one."] },
  elise: { walk: ["You're the only person who walks at my speed.", "I'm counting the trees again. Distract me."], drive: ["Drive to nowhere. I mean it. Just drive.", "The streetlights on Route 9 look like candles. I hate that I noticed that."] },
  steven: { walk: ["People say hi to me like twelve times a block. It's exhausting being this beloved.", "Race you to the corner. Kidding. Bad knee."], drive: ["Careful with her. She's older than both of us.", "This car has a tape deck. Nobody respects the tape deck."] },
  lisbeth: { walk: ["Everybody here walks so fast.", "My dad used to walk me to the bus. Every day till I was fourteen. I pretended to hate it."], drive: ["Back home I drove my uncle's truck through a cornfield once. On purpose.", "It's so flat here. I keep waiting for a hill."] },
  tyler: { walk: ["I'm basically famous on this block. The mailman knows my name.", "We should get a dog. Like, the town. A town dog."], drive: ["I'm DJing. Don't fight me on this.", "If we pass a cop, act natural. What's natural? I don't know anymore."] }
};

/* ---------- strangers on the street ---------- */
const BARKS = {
  any: ["Did you hear they found her shoe? Somebody said they found her shoe.", "My mom won't let me out after dark anymore.", "Lions are gonna win Friday. For Grace.", "That's one of them. One of the girls.", "Ugh, midterms. Like we can think about midterms.", "Mercy General won't even let her friends in.", "Pruitt chased my cousin halfway to Route 9 last night.", "Who still uses a camcorder? Oh. Right. The Herald.", "Has anyone actually seen the boathouse light on?", "Dale's fries, then the movies? No? Fine."],
  anya: ["That's Anya Butler. Don't stare.", "Captain! ...She didn't even look.", "Is it true you called the ambulance?"], elise: ["Elise, are you okay? You look pale.", "There's the girl who sees things.", "Hey, Elise! ...Never mind."],
  lisbeth: ["New girl got the spot. Convenient.", "Hey, West Virginia!", "She's nice, actually. Like, weirdly nice."], steven: ["Twelve! Big game Friday!", "Steven, my man!", "He seriously doesn't remember? Must be nice."],
  custom: ["Is that the Herald kid? Point the camera somewhere else.", "Are you new? You look new.", "You're filming? Don't film me. Okay, film me."],
  night: ["Should we even be out here?", "Did you see that? By the trees. Never mind.", "Walk faster."], bump: ["Watch it!", "Hey! Eyes up!", "Ow. Seriously?", "Sorry! Wait. YOU should be sorry."]
};

/* ---------- the phone ---------- */
const TEXTS = {
  chapter: {
    anya: [['steven', "dales later? i'll save u a booth"], ['elise', 'boathouse. ten. dont be late this time'], ['lisbeth', 'they asked me again today. i said it right. i think'], null],
    elise: [['anya', 'stop looking at the tree line in practice. people notice'], ['maddie', 'r u ok?? u ran out of the gym'], ['anya', "don't text me after 10. my mom reads them"], null],
    lisbeth: [['leo', 'mom made pot roast. come home pls'], ['anya', 'good job today. say it the same way tomorrow'], ['tyler', 'hey its tyler. from the lot. u need a ride ever?'], null],
    steven: [['tyler', 'dude ur mom called MY mom'], ['anya', 'sorry about tonight. tomorrow?'], ['elise', 'be kind to her. she wont tell u why'], null],
    custom: [['ruth', 'good tape today. more tomorrow'], ['ruth', 'someone left a note in my locker. it says STOP. so obviously we keep going'], ['ruth', 'meet me after. dont bring the camera to class'], null]
  },
  spam: [['WEVR 98.1', 'TXT WIN to 4040 for 2 tix to the Fall Fest! msg&data rates apply'], ['Mom', 'are you eating? call me back'], ['Unknown', '...is anyone there'], ['Dale', 'fries are free for Lions this week. tell the girls']],
  romance40: { any: ['{them}', "can't stop thinking about today"] },
  romance70: { any: ['{them}', 'come find me tonight. somewhere nobody looks'] },
  jealous: ['steven', 'why does everyone keep telling me to talk to elise'],
  lead: { ruth: 'got a job for u. find me in the main hall', dale: 'need a favor. come by the diner', tyler: 'bro. help. my moms home sunday', bailey: 'bet u cant run route 9 faster than us', coach: 'extra reps. gym. bring water', father: 'the chapel is open late tonight', theresa: 'please come by the house if you can', leo: 'its leo. i have a ghost plan. come over', pruitt: 'this is mr pruitt. i need a hand', maddie: 'SOS. lost the halftime cd' }
};

/* ---------- car radio ---------- */
const RADIO = [
  { name: 'WEVR 98.1 · The River', music: { bpm: 96, shift: 1 }, songs: ["'Paper Lanterns' · The Saltines", "'Route 9 Lullaby' · Halfway House", "'Lake Effect' · Kelsey & The Quiet", "'Static Hearts' · The Lowland Kids"], talk: ["You're on The River, 98.1. Fall Fest this Saturday at the fairgrounds, rain or shine.", "Shout out to the St. Mark's Lions. Friday night, under the lights. Bring a candle for Grace."] },
  { name: 'Z104 · Hits & Heat', music: { bpm: 118, shift: 1.19 }, songs: ["'Blur My Name' · Jada K", "'Flip Phone' · DJ Halo feat. Mona", "'Summer Ended Wrong' · The Varsity", "'Window Down' · Ashlee & The Kicks"], talk: ["Z104 has your hits! Caller number nine wins Usher tickets. Nine!", "It is Friday somewhere, Everett. It is not Friday here."] },
  { name: '1340 AM · Everett Talk', music: null, songs: [], talk: ["...and the Franklin family thanks everyone for the casseroles. They ask for privacy, and for anyone who knows anything to call the sheriff.", "Weather tonight: clear and cold, low of thirty-eight. Frost by morning in the low spots by the lake.", "The school board meets Tuesday on the curfew question. Mr. Pruitt will be there with, quote, a flashlight and opinions.", "Caller, you're on the air. — Yeah, hi, I just wanna say those kids know what happened. Everybody knows they know.", "Mercy General reports no change in the condition of Grace Franklin, fifteen. Prayers are being held nightly at St. Mark's chapel.", "Lost dog on Maple Row: answers to Biscuit. Afraid of the woods. Smart dog."] },
  { name: 'Off', music: null, songs: [], talk: [] }
];
