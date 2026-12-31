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

Between chapters
  When a chapter ends you get free time in Everett. The next chapter starts when you walk to the gold marker.
  - Talk (E) to anyone in the cast. They remember you: topics open up as they warm to you, and your
    choices move their friendships and relationships (Anya & Elise, Anya & Steven, Lisbeth & Tyler,
    Steven & Tyler, the twins). You can flirt, hang out (Dale's, the bleachers, the dock, the chapel steps,
    the water tower), or ask someone to walk with you. They'll ride along in the car and talk.
  - Phone (T): texts, contacts (call someone to meet up), side jobs, and a shortcut to the next chapter.
  - Car radio (R): two music stations and Everett's AM talk station.
  - Ten side jobs from Ruth, Dale, Tyler, the twins, Coach, Father Franklin, Theresa, Leo, Mr. Pruitt and Maddie.
  - Twelve secrets with no markers. The journal (J) tracks people, the web of relationships, side jobs and secrets.

Graphics (Options > Graphics: Low, Medium, High, Ultra)
  src/25_fx.js holds the surface library: tileable procedural noise, normal / roughness / occlusion maps generated from every
  texture, contact-hardening soft shadows and planar reflections. src/30_render.js holds the in-engine HDR sky (atmospheric
  scattering, clouds, stars; it also feeds the environment map), ambient occlusion, volumetric light, motion blur and the
  colour grade (GRADES: day, golden, night, inside). Skin, hair and cloth shading is in src/55_real.js.
  Volumetric light runs on Medium and up; ambient occlusion, reflections, soft shadows and motion blur on High and Ultra.
  Motion blur and film grain can be switched off in Options.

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
  grass texture from OpenGameArt (CC BY 3.0);
  people and animations from Microsoft Rocketbox (MIT, see assets/people/LICENSE-Rocketbox.md).
