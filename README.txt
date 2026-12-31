HYSTERIA - an unofficial fan game inspired by The Body (Netflix)

Story
  St. Mark's Catholic High School, 2004. Two girls audition for one open spot on the Lions, and Grace Franklin gets it.
  On Halloween the team initiates her at an old convent in the woods, the Devil's House. She has a seizure, her heart stops,
  and Anya and Lisbeth drive her home and put her to bed. Then she starts breathing again. The chapters follow the show from
  there: the coma and the cover-up, Leo's drawing, Elise's vision in church, the exorcism at the lake house, regionals,
  the pilgrims on Maple Row, the debutante ball and the night Grace wakes. Dialogue is original, and some scenes are
  moved, merged or left out.

  Play as Anya Butler (captain), Elise Zakaria (co-captain), Lisbeth Anderson (the preacher's
  daughter who lost the spot), Steven Maxwell (Anya's boyfriend), or a transfer student
  with a camcorder. Each has four chapters and three endings.
  Also in town: Tyler Santos, Father Franklin, Coach Miller, Maddie Delaney, Bailey and Brit Bradley, Grace's parents Michael and Theresa Franklin, Lisbeth's mother Catherine and brother Leo,
  Dale (Dale's Diner), Ruth Kowalski (The St. Mark's Herald) and Mr. Pruitt (campus security).

Places you can walk into
  The main hall (lockers, the Pray for Grace memorial, two classrooms), the chapel, the gym,
  Dale's Diner, the gas station shop, every house on the street (Grace's room is in the Franklin house),
  the lake house, and the ruined convent in the woods.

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

Where things are
  src/42_interiors.js furnishes every room and builds the Devil's House; src/82_story.js holds the chapters, endings and small talk.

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
