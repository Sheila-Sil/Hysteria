HYSTERIA - an unofficial fan game inspired by The Body (Netflix)

Story
  St. Mark's, Halloween 2004. Two girls tried out for one open spot on the Lions dance team.
  Grace Franklin got it, and on Halloween the team took her into the woods for a fake ritual.
  Something was passed hand to hand. Grace has been in a coma at Mercy General ever since,
  and the team has agreed on a story. But people keep seeing Grace where she cannot be.

  Play as Anya Butler (captain), Elise Zakaria (co-captain), Lisbeth Anderson (the girl who
  lost the spot and now has it), Steven Maxwell (Anya's boyfriend), or a transfer student
  with a camcorder. Each has four chapters and three endings.
  Also in town: Tyler Santos, Father Franklin, Coach Miller, Maddie Delaney, Bailey and Brit Bradley, Grace's parents Michael and Theresa Franklin, Lisbeth's mother Catherine and brother Leo,
  Dale (Dale's Diner), Ruth Kowalski (The St. Mark's Herald) and Mr. Pruitt (campus security).

Places you can walk into
  The main hall (lockers, the Pray for Grace memorial, two classrooms), the chapel, the gym,
  Dale's Diner, the gas station shop, every house on the street, and the boathouse.

Build
  sh build.sh   (concatenates src/ into index.html)

Characters
  Everyone is a realistic, fully rigged human from the Microsoft Rocketbox avatar library,
  converted to assets/people/*.glb (PEOPLE_FILE in src/55_real.js maps characters to files) (hi-poly mesh, 81-bone skeleton, colour + normal maps,
  alpha-tested hair cards). assets/people/anims_f.glb and anims_m.glb hold the shared
  Rocketbox motion-capture clips: idle, look-around, walk, run, talk, dance, sit and sad.
  The game shows its procedural mannequins until each model has streamed in.

Custom character models
  Put rigged .glb files (Mixamo-style skeleton) in assets/, add them to REAL_MODELS in
  src/55_real.js (e.g. anya: 'anya.glb'), add assets/Xbot.glb from the three.js examples
  for animations, and rebuild.

Credits
  three.js; brick, hardwood and water textures from the three.js examples;
  grass texture from OpenGameArt (CC BY 3.0); sky panoramas from Poly Haven HDRIs (CC0);
  people and animations from Microsoft Rocketbox (MIT, see assets/people/LICENSE-Rocketbox.md).
