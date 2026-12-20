import type { AffinityStoneId, ArmoryItem } from './economyData';
import type { RaceId } from '../types/forge';

export type StorySpeakerKind = 'narrator' | 'player' | 'npc';

export type StoryNpcKey =
  | 'borin-anvil-heart-kael'
  | 'caravan-master'
  | 'unit-00-the-clockwork-heretic'
  | 'magnar-iron-lung'
  | 'nerissa-of-the-atoll'
  | 'lyraen-of-the-spire'
  | 'vaelen-the-fractured-null'
  | 'valkor-the-first-smith';

export type StoryEndingId =
  | 'golden_seam'
  | 'unbroken_law'
  | 'singing_horizon'
  | 'ashen_crown';

export interface StoryDialogueLine {
  speaker: StorySpeakerKind;
  npcId?: StoryNpcKey;
  speakerName?: string;
  speakerTitle?: string;
  mood?: 'calm' | 'intense' | 'ominous' | 'warm' | 'cosmic';
  text: string;
}

export interface StoryRewardBundle {
  coins?: number;
  xp?: number;
  renown?: number;
  manaStones?: number;
  sketchInsight?: number;
  suspicionDelta?: number;
  ingots?: Record<string, number>;
  ores?: Record<string, number>;
  stoneId?: AffinityStoneId;
  stoneAmount?: number;
  endingId?: StoryEndingId;
  summary: string;
}

export interface StoryChoiceOption {
  id: string;
  label: string;
  sublabel: string;
  consequenceTag: string;
  tone: 'gold' | 'teal' | 'amber' | 'danger';
  replyLines: StoryDialogueLine[];
  effect: StoryRewardBundle;
}

export interface StoryChoiceBlock {
  choiceKey: string;
  prompt: string;
  options: StoryChoiceOption[];
}

export type StoryObjectiveKind =
  | 'study_or_draft'
  | 'forge_first_item'
  | 'mine_or_smelt'
  | 'grade_a_or_trial1'
  | 'expedition_or_renown25'
  | 'forge_t2_or_trial2'
  | 'reach_t3_or_trial3'
  | 'dual_alloy_or_trial4'
  | 'forge_t4_or_4trials'
  | 'ascendant_trial5'
  | 'apex_finale';

export interface StoryChapterDef {
  id: string;
  act: 1 | 2 | 3 | 4 | 5;
  actTitle: string;
  chapterCode: string;
  title: string;
  subtitle: string;
  recommendedLevel: number;
  featuredNpcId: StoryNpcKey;
  featuredNpcName: string;
  featuredNpcRole: string;
  locationLabel: string;
  objectiveKind: StoryObjectiveKind;
  objectiveLabel: string;
  objectiveHintTab: 'home' | 'mining' | 'smelting' | 'forging' | 'shop' | 'quests';
  introLines: StoryDialogueLine[];
  choice?: StoryChoiceBlock;
  completionLines: StoryDialogueLine[];
  reward: StoryRewardBundle;
}

export interface StoryProgressState {
  currentChapterId: string;
  completedChapterIds: string[];
  seenIntroChapterIds: string[];
  choices: Record<string, string>;
  endingUnlocked: StoryEndingId | null;
}

export const INITIAL_STORY_PROGRESS: StoryProgressState = {
  currentChapterId: 'ch1_1_first_toll',
  completedChapterIds: [],
  seenIntroChapterIds: [],
  choices: {},
  endingUnlocked: null,
};

export const NPC_CAST_META: Record<
  StoryNpcKey,
  { name: string; title: string; faction: string; portraitUrl: string; accentHex: string }
> = {
  'borin-anvil-heart-kael': {
    name: 'Borin "Anvil-Heart" Kael',
    title: 'Grandmaster · Defect-Alchemist',
    faction: 'The Ironbound Guild · Ferrum',
    portraitUrl: '/assets/npcs/borin-anvil-heart-kael.png',
    accentHex: '#f2cf83',
  },
  'caravan-master': {
    name: 'Kaelen "Lantern" Vex',
    title: 'Shadow Caravan Broker',
    faction: 'Unregistered Night Caravans',
    portraitUrl: '/assets/npcs/caravan-master.png',
    accentHex: '#f59e0b',
  },
  'unit-00-the-clockwork-heretic': {
    name: 'Unit-00 "The Clockwork Heretic"',
    title: 'Grandmaster · Kinetic Artificer',
    faction: 'Cinder-Rim Outpost · Crater Scavengers',
    portraitUrl: '/assets/npcs/unit-00-the-clockwork-heretic.png',
    accentHex: '#38bdf8',
  },
  'magnar-iron-lung': {
    name: 'Magnar Iron-Lung',
    title: 'Royal Mythic-Smith · Enforcer of Steel',
    faction: 'Val-Karos · The Sovereign Courts',
    portraitUrl: '/assets/npcs/magnar-iron-lung.png',
    accentHex: '#ef4444',
  },
  'nerissa-of-the-atoll': {
    name: 'Nerissa of the Atoll',
    title: 'Mythic-Smith · Hydrostatic Navigator',
    faction: 'Leviathan Bone Atoll · Outer Sea',
    portraitUrl: '/assets/npcs/nerissa-of-the-atoll.png',
    accentHex: '#14b8a6',
  },
  'lyraen-of-the-spire': {
    name: 'Lyraen of the Spire',
    title: 'Mythic-Smith · Keeper of the 10 Runes',
    faction: 'Aethel-Spire · The Leyline Conclave',
    portraitUrl: '/assets/npcs/lyraen-of-the-spire.png',
    accentHex: '#7beaf2',
  },
  'vaelen-the-fractured-null': {
    name: 'Vaelen "The Fractured Null"',
    title: 'Forge-Ascendant (Lvl 98) · Singularity Keeper',
    faction: 'Astral Citadel · The Astral Wardens',
    portraitUrl: '/assets/npcs/vaelen-the-fractured-null.png',
    accentHex: '#a855f7',
  },
  'valkor-the-first-smith': {
    name: 'Valkor, The First Smith',
    title: 'Primordial Sovereign · God of Blacksmiths',
    faction: 'The Akashic Anvil · Beyond the Star-Curtain',
    portraitUrl: '/assets/npcs/valkor-the-first-smith.png',
    accentHex: '#fde047',
  },
};

export const STORY_ENDING_META: Record<
  StoryEndingId,
  { title: string; subtitle: string; badge: string; epilogue: string }
> = {
  golden_seam: {
    title: 'ENDING I — THE GOLDEN SEAM',
    subtitle: 'True Kintsugi Ending · Heir of Living Creation',
    badge: 'KINTSUGI WORLD',
    epilogue:
      'You did not erase the cracks in the sky—you inlaid the firmament of Khor-Vael with living Primordial Gold. A golden seam now arcs across the horizon, reminding every generation that problems are the eternal fuel of creation. Borin hangs his hammer in peace; your frontier forge becomes the heartbeat of a united realm.',
  },
  unbroken_law: {
    title: 'ENDING II — THE UNBROKEN LAW',
    subtitle: 'Absolute Purity Ending · Five Anchors Restored',
    badge: 'ABSOLUTE PURITY',
    epilogue:
      'All five Primordial Weapons lock back into place with zero compromise. The Fractured Skies seal shut for a thousand years, ending Calamity Drift and Dimensional Fractures alike. Peace returns to the five nations—though cosmic ore slips once more beyond mortal reach, and Vaelen finally sleeps in quiet starlight.',
  },
  singing_horizon: {
    title: 'ENDING III — THE SINGING HORIZON',
    subtitle: 'Endless Invention Ending · Age of Equal Forges',
    badge: 'ERA VI: INVENTION',
    epilogue:
      'Guided by Lyraen’s runes, Nerissa’s tides, and Unit-00’s clockwork rings, you turn the Star-Rift into a controlled celestial gateway. Age VI dawns: Constructs, Pelagians, and Star-Scarred stand as equals in every guild hall, and the trade routes of Khor-Vael reach beyond the clouds.',
  },
  ashen_crown: {
    title: 'ENDING IV — THE ASHEN CROWN',
    subtitle: 'Forbidden Sovereignty · God-Smith of Ruin & Ember',
    badge: 'CALAMITY SOVEREIGN',
    epilogue:
      'Through Calamity Vessel and forbidden mastery, you force The Akashic Anvil itself to bow. Valkor steps back in heavy silence, leaving the Crown of the First Spark upon your brow. All five nations kneel before your furnace—yet the skies burn crimson as Age VI begins under your iron will.',
  },
};

/** 6 Dynamic Racial Origin Opening Lines automatically injected at the start of Chapter 1.1 */
export const RACIAL_ORIGIN_LINES: Record<RaceId, StoryDialogueLine[]> = {
  human: [
    {
      speaker: 'narrator',
      mood: 'warm',
      text: 'You inherit no stone lungs, no leyline veins, and no iron chassis—only a scarred frontier workshop in Ironhearth Hold, a half-burned sketchbook, and a cracked heirloom anvil laced with gold.',
    },
    {
      speaker: 'npc',
      npcId: 'borin-anvil-heart-kael',
      mood: 'warm',
      text: 'Your old master vanished chasing rumors of the Fractured Skies, kid. Left you forty-four ingots and this stubborn hearth. Good—human hands bend because we learn to adapt.',
    },
  ],
  ferrok_kin: [
    {
      speaker: 'narrator',
      mood: 'intense',
      text: 'Cast out of Val-Anvil for questioning Royal Mythic-Smith Magnar Iron-Lung’s iron dogma, your ember-veined lungs still remember the sulfur smoke of the volcanic pits.',
    },
    {
      speaker: 'npc',
      npcId: 'borin-anvil-heart-kael',
      mood: 'warm',
      text: 'Magnar’s loss is Ferrum’s gain. A Ferrok-Kin who refuses to smash a blueprint just because it has springs? Sit by my hearth—let’s see what those iron lungs can forge.',
    },
  ],
  aethel_born: [
    {
      speaker: 'narrator',
      mood: 'calm',
      text: 'Exiled from Aethel-Spire after a faint brush with crater-void singed your left fingertips, your ley-veined blood hums uneasily beside humble mortal coal.',
    },
    {
      speaker: 'npc',
      npcId: 'borin-anvil-heart-kael',
      mood: 'warm',
      text: 'Lyraen wrote to me in cold silver ink: "Do not let them back into the Spire until they understand honest iron." Fine. Let’s teach those delicate fingers how real steel sings.',
    },
  ],
  kineti_construct: [
    {
      speaker: 'narrator',
      mood: 'ominous',
      text: 'Your optics flicker awake inside an abandoned Ferrum storeroom. Inside your chest-plate lies an encrypted torque-plate signed only: "UNIT-00 — STAY OFF VAL-KAROS LEDGERS."',
    },
    {
      speaker: 'npc',
      npcId: 'borin-anvil-heart-kael',
      mood: 'warm',
      text: 'Easy now—I oiled your shoulder hinges before Magnar’s Flesh Edict inspectors walked past the gate. You’ve got a forge-soul inside that brass, construct. Keep your head low and your hammer ready.',
    },
  ],
  pelagian: [
    {
      speaker: 'narrator',
      mood: 'calm',
      text: 'Sent ashore by Nerissa of the Atoll with a sealed vial of Abyssal Trench brine, your vessel shattered in an anomaly squall. Dry inland heat bites at your sea-forged scales.',
    },
    {
      speaker: 'npc',
      npcId: 'borin-anvil-heart-kael',
      mood: 'warm',
      text: 'Nerissa’s courier! I kept the quench trough filled with cool brine just for you. Stay at this frontier smithy until you master dry-furnace fire—the mainland needs tide-forged eyes.',
    },
  ],
  star_scarred: [
    {
      speaker: 'narrator',
      mood: 'ominous',
      text: 'Val-Karos guards lowered spears at your violet-cracked skin and called you a bringer of Calamity Drift. Only one door stayed unbolted—by quiet request of a letter stamped from Astral Citadel.',
    },
    {
      speaker: 'npc',
      npcId: 'borin-anvil-heart-kael',
      mood: 'warm',
      text: 'Vaelen rarely asks favors, so I didn’t ask questions. I know Tier-1 iron cracks in Star-Scarred hands—that’s why we’ll temper your discipline first, before the sky tears any wider.',
    },
  ],
};

/** Full 12-Chapter Playable Story Campaign (Act I through Act V) */
export const STORY_CHAPTERS: StoryChapterDef[] = [
  // =========================================================================
  // ACT I — EMBERS OVER ASH (LVL 1–15)
  // =========================================================================
  {
    id: 'ch1_1_first_toll',
    act: 1,
    actTitle: 'ACT I · EMBERS OVER ASH',
    chapterCode: 'I-1',
    title: 'The First Fracture Toll',
    subtitle: 'Prologue · Awakening the Inherited Smithy',
    recommendedLevel: 1,
    featuredNpcId: 'borin-anvil-heart-kael',
    featuredNpcName: NPC_CAST_META['borin-anvil-heart-kael'].name,
    featuredNpcRole: 'Grandmaster Mentor · Ironhearth Hold',
    locationLabel: 'Home Hearth & Drafting Study',
    objectiveKind: 'study_or_draft',
    objectiveLabel: 'Study Theory at the Home Drafting Desk (or draft a new Blueprint)',
    objectiveHintTab: 'home',
    introLines: [
      {
        speaker: 'narrator',
        mood: 'ominous',
        text: 'Era V: The Age of Fractured Skies. On a winter midnight, the Hearth Star flickered three times overhead—and every anvil across Khor-Vael rang with a single, unearthly cracked note.',
      },
      // Racial origin lines are dynamically inserted here by getChapterIntroLines()!
      {
        speaker: 'npc',
        npcId: 'borin-anvil-heart-kael',
        mood: 'intense',
        text: 'Hear that low hum in the heirloom anvil? That wasn’t a storm. Something beyond the sky-curtain shifted. Before you swing a hammer in anger, open that burnt sketchbook on your Home Desk.',
      },
      {
        speaker: 'npc',
        npcId: 'borin-anvil-heart-kael',
        mood: 'warm',
        text: 'A reckless apprentice hits hot metal first and thinks later. A master solves the problem on parchment first—study theory at your Drafting Desk and sketch your next design.',
      },
      {
        speaker: 'player',
        mood: 'calm',
        text: 'Understood, Grandmaster. I will study the sketchbook and prepare my first blueprint before lighting the furnace.',
      },
    ],
    completionLines: [
      {
        speaker: 'npc',
        npcId: 'borin-anvil-heart-kael',
        mood: 'warm',
        text: 'Sharp lines—clean geometry! Notice how the sketchbook’s margins carry symbols of the Five Unforged? Keep those pages close. Now let’s put ink to fire.',
      },
    ],
    reward: {
      coins: 65,
      xp: 45,
      renown: 5,
      sketchInsight: 15,
      summary: '+65 Coins · +45 XP · +15 Insight · +5 Renown',
    },
  },
  {
    id: 'ch1_2_first_blade',
    act: 1,
    actTitle: 'ACT I · EMBERS OVER ASH',
    chapterCode: 'I-2',
    title: 'Steel Before Pride',
    subtitle: 'Lighting the Frontier Crucible',
    recommendedLevel: 2,
    featuredNpcId: 'borin-anvil-heart-kael',
    featuredNpcName: NPC_CAST_META['borin-anvil-heart-kael'].name,
    featuredNpcRole: 'Grandmaster Mentor · Ironhearth Hold',
    locationLabel: 'Outdoor Smithy & Anvil',
    objectiveKind: 'forge_first_item',
    objectiveLabel: 'Forge at least 1 intact weapon or tool (non-Slag) in the Forge Studio',
    objectiveHintTab: 'forging',
    introLines: [
      {
        speaker: 'npc',
        npcId: 'borin-anvil-heart-kael',
        mood: 'warm',
        text: 'The Ferrum frontier scouts are short on blades since Val-Karos tightened metal patrols. Don’t worry about legendary ores yet—iron and copper never betray a smith who listens.',
      },
      {
        speaker: 'npc',
        npcId: 'borin-anvil-heart-kael',
        mood: 'intense',
        text: 'Heat the ingot cleanly inside the optimal band, strike with rhythm on the anvil, and watch your Quench depth. Bring me one honest, unbroken piece from your furnace.',
      },
      {
        speaker: 'player',
        mood: 'intense',
        text: 'The coals are ready. I’ll forge a blade worthy of the Ironbound seal.',
      },
    ],
    completionLines: [
      {
        speaker: 'narrator',
        mood: 'warm',
        text: 'Borin taps the flat of your finished piece with a calloused knuckle, eyes closed, listening to the steel ring cleanly into the evening air.',
      },
      {
        speaker: 'npc',
        npcId: 'borin-anvil-heart-kael',
        mood: 'warm',
        text: 'Solid grain. No hollow echo. Take this Fire Stone from my belt pouch—when you’re ready to imbue heat into steel, remember that every stone demands respect for the metal’s nature.',
      },
    ],
    reward: {
      coins: 95,
      xp: 65,
      renown: 8,
      stoneId: 'fire_stone',
      stoneAmount: 1,
      summary: '+95 Coins · +65 XP · +1 Fire Stone · +8 Renown',
    },
  },
  {
    id: 'ch1_3_lantern_shadow',
    act: 1,
    actTitle: 'ACT I · EMBERS OVER ASH',
    chapterCode: 'I-3',
    title: 'Lantern at Midnight',
    subtitle: 'Temptation of the Shadow Caravan',
    recommendedLevel: 4,
    featuredNpcId: 'caravan-master',
    featuredNpcName: NPC_CAST_META['caravan-master'].name,
    featuredNpcRole: 'Shadow Caravan Broker',
    locationLabel: 'Mining Grounds & Outdoor Crucible',
    objectiveKind: 'mine_or_smelt',
    objectiveLabel: 'Mine ore in the Expedition Zones or Smelt ingots at the Crucible',
    objectiveHintTab: 'mining',
    introLines: [
      {
        speaker: 'narrator',
        mood: 'ominous',
        text: 'Late at night, a brass lantern taps gently against your shutter. A hooded merchant with soot-stained goggles slips inside, smelling of wet basalt and illicit mint-smoke.',
      },
      {
        speaker: 'npc',
        npcId: 'caravan-master',
        mood: 'ominous',
        text: 'Heh... Borin’s new protégé. Name’s Kaelen Vex. Rumor says Val-Karos just doubled road tariffs on raw ore. Why break your back in Thunder Ridge when I can melt royal coins or drop unmarked iron at your back door?',
      },
      {
        speaker: 'player',
        mood: 'calm',
        text: 'Coin smelting violates the Sovereign Mint laws. Why risk an inspection raid for a frontier workshop?',
      },
      {
        speaker: 'npc',
        npcId: 'caravan-master',
        mood: 'intense',
        text: 'Because a Cold War of Metals is coming, friend. Magnar and Lyraen are squeezing every independent forge dry. Make your call—take my off-ledger crate, or swing your own pickaxe.',
      },
    ],
    choice: {
      choiceKey: 'act1_kaelen_deal',
      prompt: 'How do you answer Kaelen "Lantern" Vex’s midnight offer?',
      options: [
        {
          id: 'accept_contraband',
          label: 'Accept the Unmarked Iron Crate',
          sublabel: '"Leave the ingots by the quench barrel. Don’t tell Borin."',
          consequenceTag: '+120c · +4 Iron Ingot · +18 Suspicion Heat',
          tone: 'amber',
          effect: {
            coins: 120,
            ingots: { iron: 4 },
            suspicionDelta: 18,
            summary: '+120 Coins · +4 Iron Ingots · +18 Suspicion Heat',
          },
          replyLines: [
            {
              speaker: 'npc',
              npcId: 'caravan-master',
              mood: 'warm',
              text: 'Smart smith. Pragmatism keeps the fire lit when nobles play politics. Look me up in the Smelt Black Market whenever you need metals the guilds try to hoard.',
            },
          ],
        },
        {
          id: 'refuse_honest',
          label: 'Refuse & Trust Your Own Pickaxe',
          sublabel: '"Keep your contraband. My forge stands on clean ore and clean books."',
          consequenceTag: '+60 XP · +15 Renown · +6 Copper Ore',
          tone: 'teal',
          effect: {
            xp: 60,
            renown: 15,
            ores: { copper: 6 },
            summary: '+60 XP · +15 Renown · +6 Copper Ore',
          },
          replyLines: [
            {
              speaker: 'npc',
              npcId: 'caravan-master',
              mood: 'calm',
              text: 'Hmph... stubborn just like Borin. Respect, I suppose. Here—take a free map-marking to a rich Copper seam anyway. You’ll remember my lantern when the embargo bites harder.',
            },
          ],
        },
      ],
    },
    completionLines: [
      {
        speaker: 'narrator',
        mood: 'ominous',
        text: 'While breaking apart deep Ferrum rock, your pickaxe strikes a strange, light-drinking violet shard that refuses to soften even in white-hot coal. A chilling omen of what sleeps beneath Khor-Vael.',
      },
    ],
    reward: {
      coins: 110,
      xp: 75,
      renown: 10,
      summary: '+110 Coins · +75 XP · +10 Renown',
    },
  },
  {
    id: 'ch1_4_golden_scar',
    act: 1,
    actTitle: 'ACT I · EMBERS OVER ASH',
    chapterCode: 'I-4',
    title: 'The Golden Scar (Act I Climax)',
    subtitle: 'Borin’s Kintsugi Doctrine & Journeyman Seal',
    recommendedLevel: 5,
    featuredNpcId: 'borin-anvil-heart-kael',
    featuredNpcName: NPC_CAST_META['borin-anvil-heart-kael'].name,
    featuredNpcRole: 'Grandmaster Mentor · Ironhearth Hold',
    locationLabel: 'Quests → Breakthrough Trial I',
    objectiveKind: 'grade_a_or_trial1',
    objectiveLabel: 'Forge a Grade A+ masterpiece or clear Breakthrough Trial I (Borin)',
    objectiveHintTab: 'quests',
    introLines: [
      {
        speaker: 'narrator',
        mood: 'intense',
        text: 'Lightning splits the sky above Thunder Ridge. Borin inspects the light-drinking violet shard you uncovered, his jovial expression hardening for the first time.',
      },
      {
        speaker: 'npc',
        npcId: 'borin-anvil-heart-kael',
        mood: 'intense',
        text: 'Void-taint... inside a Tier-1 Ferrum vein? That shouldn’t exist outside Cataclysm Crater. And worse—dispatches just rode in: Magnar Iron-Lung and Lyraen of the Spire have declared a full metal embargo on each other.',
      },
      {
        speaker: 'npc',
        npcId: 'borin-anvil-heart-kael',
        mood: 'warm',
        text: 'If you’re going to survive what’s coming, remember Kintsugi: when steel cracks in the storm, never throw it in the scrap pile—pour gold into the scar so the world sees how strength survives. Prove yourself with a Grade A+ work or pass my Trial I!',
      },
    ],
    completionLines: [
      {
        speaker: 'npc',
        npcId: 'borin-anvil-heart-kael',
        mood: 'warm',
        text: 'By the Anvil... you’ve earned the Journeyman Seal. Now I need a favor no guild courier dares touch: carry this crate of Titanium gears out to Cinder-Rim Outpost—to the one mind insane enough to decode that violet shard.',
      },
    ],
    reward: {
      coins: 160,
      xp: 120,
      renown: 18,
      manaStones: 2,
      summary: '+160 Coins · +120 XP · +2 Mana Stones · +18 Renown',
    },
  },

  // =========================================================================
  // ACT II — COLD WAR OF METALS (LVL 16–35)
  // =========================================================================
  {
    id: 'ch2_1_iron_embargo',
    act: 2,
    actTitle: 'ACT II · COLD WAR OF METALS',
    chapterCode: 'II-1',
    title: 'Two Giants at War',
    subtitle: 'Val-Karos Steel vs Aethel-Spire Runes',
    recommendedLevel: 12,
    featuredNpcId: 'magnar-iron-lung',
    featuredNpcName: NPC_CAST_META['magnar-iron-lung'].name,
    featuredNpcRole: 'Royal Mythic-Smith · Val-Karos',
    locationLabel: 'Proving Grounds & Trade Roads',
    objectiveKind: 'expedition_or_renown25',
    objectiveLabel: 'Dispatch 1 Proving Grounds Expedition (Quests) or reach 25+ Renown',
    objectiveHintTab: 'quests',
    introLines: [
      {
        speaker: 'narrator',
        mood: 'intense',
        text: 'Across the Anvil Heartlands, caravan roads choke under royal checkpoints. Two towering decrees hang nailed to every guild post—one stamped in Adamantite wax, the other glowing with Leyline silver.',
      },
      {
        speaker: 'npc',
        npcId: 'magnar-iron-lung',
        mood: 'intense',
        text: 'Let the Spire elves starve for honest Adamantite! Gears and pretty runes are toys for hands too weak to swing true steel. Any smith caught aiding the Clockwork Heretic will answer to the Sovereign Courts!',
      },
      {
        speaker: 'npc',
        npcId: 'lyraen-of-the-spire',
        mood: 'calm',
        text: 'How terribly loud Magnar grows when his furnaces run short of Philosopher’s Dust. A blade without harmonic etching is merely a polished club. Until Val-Karos lifts its tariffs, not one Aether Token leaves the Spire.',
      },
      {
        speaker: 'player',
        mood: 'intense',
        text: 'While the Mythic-Smiths choke each other’s trade routes, frontier beasts are pushing through the craters. I’ll test my steel in the Proving Grounds and earn enough Renown to cross into Black Crater.',
      },
    ],
    completionLines: [
      {
        speaker: 'narrator',
        mood: 'warm',
        text: 'Battle-tested reports of your blades spread rapidly along the caravan trails. Scavenger lookouts lower their harpoons and wave you down the ash-choked ramp toward Cinder-Rim Outpost.',
      },
    ],
    reward: {
      coins: 210,
      xp: 140,
      renown: 20,
      manaStones: 2,
      summary: '+210 Coins · +140 XP · +2 Mana Stones · +20 Renown',
    },
  },
  {
    id: 'ch2_2_clockwork_heretic',
    act: 2,
    actTitle: 'ACT II · COLD WAR OF METALS',
    chapterCode: 'II-2',
    title: 'Voice in Milliseconds',
    subtitle: 'Unit-00 & The Siege of Cinder-Rim',
    recommendedLevel: 18,
    featuredNpcId: 'unit-00-the-clockwork-heretic',
    featuredNpcName: NPC_CAST_META['unit-00-the-clockwork-heretic'].name,
    featuredNpcRole: 'Grandmaster Artificer · Crater Scavengers',
    locationLabel: 'Cinder-Rim Outpost · Black Crater',
    objectiveKind: 'forge_t2_or_trial2',
    objectiveLabel: 'Forge a Tier-2+ item with Affinity/Discipline or clear Trial II (Unit-00)',
    objectiveHintTab: 'forging',
    introLines: [
      {
        speaker: 'narrator',
        mood: 'ominous',
        text: 'Inside a workshop bolted directly into a meteoric cliffside, a brass-plated automaton calmly detaches its own left forearm, locks it to the bench as an improvised anvil, and inspects your violet shard.',
      },
      {
        speaker: 'npc',
        npcId: 'unit-00-the-clockwork-heretic',
        mood: 'calm',
        text: 'Scan complete in 412 milliseconds. Borin’s apprentice, correct? This shard is Null-Spindle residue—one of Valkor’s Five Unforged spatial pins is fracturing. Val-Karos calls my kinetic limbs "heresy", yet steel alone cannot hold space together.',
      },
      {
        speaker: 'npc',
        npcId: 'magnar-iron-lung',
        mood: 'intense',
        text: '(Horn blasts outside the crater gate!) Surrender the workshop, Unit-00! You carved away your own mortal flesh in defiance of the Flesh Edict—I will not watch my oldest forge-brother turn into a Calamity engine!',
      },
      {
        speaker: 'player',
        mood: 'intense',
        text: 'Wait—Magnar called you his forge-brother?! You were once a mortal smith beside him?',
      },
      {
        speaker: 'npc',
        npcId: 'unit-00-the-clockwork-heretic',
        mood: 'ominous',
        text: 'Probability of emotional distortion: 94%. When the Crater collapsed forty years ago, I replaced my burned lungs and shattered arms with Titanium so the miners could escape. Choose swiftly, smith—Magnar’s battering rams reach this door in sixty seconds.',
      },
    ],
    choice: {
      choiceKey: 'act2_unit00_crisis',
      prompt: 'Magnar’s enforcers are breaching Cinder-Rim Outpost. Where do you stand?',
      options: [
        {
          id: 'defend_unit00',
          label: 'Defend Unit-00 & Embrace Clockwork Invention',
          sublabel: '"Progress isn’t heresy! Activate the Gravity-Caltrops—buy him time!"',
          consequenceTag: '+Volt Quartz · +200 XP · Clockwork Alliance',
          tone: 'teal',
          effect: {
            xp: 200,
            stoneId: 'volt_quartz',
            stoneAmount: 1,
            manaStones: 2,
            summary: '+200 XP · +1 Volt Quartz · +2 Mana Stones (Clockwork Alliance)',
          },
          replyLines: [
            {
              speaker: 'npc',
              npcId: 'unit-00-the-clockwork-heretic',
              mood: 'warm',
              text: 'Calculated gratitude: maximum. Magnar’s enforcers are pinned harmlessly in zero-friction caltrops. Take my Volt Quartz and precision blueprints—destiny is merely a gear waiting for harder torque.',
            },
          ],
        },
        {
          id: 'mediate_borin',
          label: 'Step Between Them & Expose the Null-Spindle Shard',
          sublabel: '"Lower your hammers! The sky itself is tearing—stop fighting old ghosts!"',
          consequenceTag: '+30 Renown · +150 XP · +120c · Peace Broker',
          tone: 'gold',
          effect: {
            renown: 30,
            xp: 150,
            coins: 120,
            summary: '+30 Renown · +150 XP · +120 Coins (Peace Broker)',
          },
          replyLines: [
            {
              speaker: 'npc',
              npcId: 'magnar-iron-lung',
              mood: 'ominous',
              text: '...A fragment of the Null-Spindle? Tch. Stand down, men! We retreat for now—but do not think this settles my debt with you, construct. Or with you, apprentice.',
            },
          ],
        },
        {
          id: 'side_valkaros',
          label: 'Uphold Val-Karos Law & Seize the Calamity Cores',
          sublabel: '"Calamity Ore belongs under Sovereign lock before it kills another city."',
          consequenceTag: '+300c · +3 Adamantite Ore · Royal Favor',
          tone: 'amber',
          effect: {
            coins: 300,
            ores: { adamantite: 3 },
            renown: 15,
            summary: '+300 Coins · +3 Adamantite Ore · +15 Renown (Val-Karos Favor)',
          },
          replyLines: [
            {
              speaker: 'npc',
              npcId: 'unit-00-the-clockwork-heretic',
              mood: 'ominous',
              text: 'Disappointing variable. Escaping via vertical shaft. You will learn soon enough that Magnar’s walls cannot block a falling star.',
            },
          ],
        },
      ],
    },
    completionLines: [
      {
        speaker: 'narrator',
        mood: 'calm',
        text: 'As dusk settles over the crater, a salt-stained messenger gull drops a blue-waxed scroll onto your anvil—sealed with the Leviathan Crest of Nerissa of the Atoll.',
      },
    ],
    reward: {
      coins: 260,
      xp: 180,
      renown: 22,
      manaStones: 3,
      summary: '+260 Coins · +180 XP · +3 Mana Stones · +22 Renown',
    },
  },

  // =========================================================================
  // ACT III — TRENCH & SPIRE (LVL 36–60)
  // =========================================================================
  {
    id: 'ch3_1_trench_hammer',
    act: 3,
    actTitle: 'ACT III · TRENCH & SPIRE',
    chapterCode: 'III-1',
    title: 'The Unseen Hammer',
    subtitle: 'Nerissa & The Abyssal Forge-Trench',
    recommendedLevel: 32,
    featuredNpcId: 'nerissa-of-the-atoll',
    featuredNpcName: NPC_CAST_META['nerissa-of-the-atoll'].name,
    featuredNpcRole: 'Mythic-Smith · Leviathan Bone Atoll',
    locationLabel: 'Outer Ocean · Abyssal Spire Trench',
    objectiveKind: 'reach_t3_or_trial3',
    objectiveLabel: 'Forge a Tier-3+ masterpiece or clear Breakthrough Trial III (Nerissa)',
    objectiveHintTab: 'forging',
    introLines: [
      {
        speaker: 'narrator',
        mood: 'calm',
        text: 'Beyond the Salt-Glass Isles, massive bleached leviathan ribs arch over turquoise docks. Nerissa of the Atoll stands knee-deep in pressurized brine—not a single open flame burns in her smithy.',
      },
      {
        speaker: 'npc',
        npcId: 'nerissa-of-the-atoll',
        mood: 'warm',
        text: 'Land-dwellers think only fire can bend steel. Take your alloy down where ten thousand tons of ocean press on every knuckle—and you’ll meet the unseen hammer.',
      },
      {
        speaker: 'npc',
        npcId: 'nerissa-of-the-atoll',
        mood: 'ominous',
        text: 'Down in the Abyssal Forge-Trench, Abyss-Anchor—the Sunken Crown—is corroding. Primordial Leviathans are waking. Forge Tier-3 pressure-worthy gear and help me bring proof to Lyraen at Aethel-Spire!',
      },
    ],
    completionLines: [
      {
        speaker: 'npc',
        npcId: 'nerissa-of-the-atoll',
        mood: 'warm',
        text: 'Tide-worthy craftsmanship! Even dry-land steel holds under trench pressure when tempered right. Pack your tools—we’re ascending Aethel-Spire to force Lyraen to open the Ten Runes.',
      },
    ],
    reward: {
      coins: 360,
      xp: 250,
      renown: 28,
      stoneId: 'frost_crystal',
      stoneAmount: 2,
      summary: '+360 Coins · +250 XP · +2 Frost Crystals · +28 Renown',
    },
  },
  {
    id: 'ch3_2_singing_tower',
    act: 3,
    actTitle: 'ACT III · TRENCH & SPIRE',
    chapterCode: 'III-2',
    title: 'Silence at Aethel-Spire',
    subtitle: 'Anomaly Forging & The Flesh Edict Ambush',
    recommendedLevel: 45,
    featuredNpcId: 'lyraen-of-the-spire',
    featuredNpcName: NPC_CAST_META['lyraen-of-the-spire'].name,
    featuredNpcRole: 'Mythic-Smith · The Leyline Conclave',
    locationLabel: 'Aethel-Spire & Border Trade Summit',
    objectiveKind: 'dual_alloy_or_trial4',
    objectiveLabel: 'Forge a Dual-Metal Alloy / Tempered +5 weapon or clear Trial IV',
    objectiveHintTab: 'forging',
    introLines: [
      {
        speaker: 'narrator',
        mood: 'calm',
        text: 'Inside the crystal halls of Aethel-Spire, every footstep is hushed by Ley-Silk tapestries. Lyraen lowers her monocle as you unroll your burnt heirloom sketchbook.',
      },
      {
        speaker: 'npc',
        npcId: 'lyraen-of-the-spire',
        mood: 'calm',
        text: 'Impossible... those margin diagrams map Dual-Polarity Alloying—binding opposing Magmaite and Froststeel without shattering the blade. Perhaps you are not merely another soot-stained brute.',
      },
      {
        speaker: 'narrator',
        mood: 'ominous',
        text: 'Suddenly, alarm chimes shatter the Spire summit! Below in the Neutral Trade Hall, Kaelen Vex’s shadow syndicate unleashes a forbidden Condensed Soul-Shard—triggering a violent Ego Rebellion that tears through the guards!',
      },
      {
        speaker: 'npc',
        npcId: 'caravan-master',
        mood: 'intense',
        text: 'Wait—don’t strike me! I smuggled ore, never souls! My employers crossed the Flesh Edict behind my back! Catch this Purification Signet blueprint—only a smith who fuses Magnar’s steel and Lyraen’s runes can silence that cursed blade!',
      },
    ],
    choice: {
      choiceKey: 'act3_soul_shard_crisis',
      prompt: 'The rogue Soul-Shard weapon is tearing the Neutral Summit apart. How do you break its Ego?',
      options: [
        {
          id: 'harmonic_relay',
          label: 'Seal It via Magnar–Lyraen Harmonic Relay',
          sublabel: '"Hold the blade steady, Magnar! Lyraen—carve the Vael-Oros seal NOW!"',
          consequenceTag: '+45 Renown · +4 Mana Stones · Cold War Truce',
          tone: 'teal',
          effect: {
            renown: 45,
            manaStones: 4,
            xp: 220,
            summary: '+45 Renown · +4 Mana Stones · +220 XP (Cold War Ceasefire!)',
          },
          replyLines: [
            {
              speaker: 'npc',
              npcId: 'lyraen-of-the-spire',
              mood: 'warm',
              text: 'Hmph... I never imagined thanking Magnar Iron-Lung for holding an anvil steady. Your Relay Forging saved the Spire, artisan. Our embargo ends tonight.',
            },
          ],
        },
        {
          id: 'absorb_calamity',
          label: 'Siphon the Rogue Soul-Shard Into Your Own Crucible',
          sublabel: '"If the Flesh Edict cannot tame forbidden power, I will!"',
          consequenceTag: '+1 Void Essence · +450c · +35 Suspicion (Taboo Path)',
          tone: 'danger',
          effect: {
            stoneId: 'void_essence',
            stoneAmount: 1,
            coins: 450,
            suspicionDelta: 35,
            summary: '+1 Void Essence · +450 Coins · +35 Suspicion (Flesh Edict Broken)',
          },
          replyLines: [
            {
              speaker: 'npc',
              npcId: 'magnar-iron-lung',
              mood: 'ominous',
              text: 'Madness! You drank the Soul-Shard’s resonance into your own hammer?! The entire realm will watch your every stroke from this day forward!',
            },
          ],
        },
      ],
    },
    completionLines: [
      {
        speaker: 'narrator',
        mood: 'ominous',
        text: 'Before the smoke clears from the summit floor, the northern sky rips open in blinding indigo fire. A crystal courier descends from Astral Citadel bearing a single name: VAELEN.',
      },
    ],
    reward: {
      coins: 520,
      xp: 340,
      renown: 35,
      manaStones: 5,
      summary: '+520 Coins · +340 XP · +5 Mana Stones · +35 Renown',
    },
  },

  // =========================================================================
  // ACT IV — FRACTURED SKIES (LVL 61–90)
  // =========================================================================
  {
    id: 'ch4_1_fractured_null',
    act: 4,
    actTitle: 'ACT IV · FRACTURED SKIES',
    chapterCode: 'IV-1',
    title: 'The Pariah at Level 98',
    subtitle: 'Vaelen & The Truth of Your Heirloom Anvil',
    recommendedLevel: 62,
    featuredNpcId: 'vaelen-the-fractured-null',
    featuredNpcName: NPC_CAST_META['vaelen-the-fractured-null'].name,
    featuredNpcRole: 'Forge-Ascendant (Lvl 98) · Astral Citadel',
    locationLabel: 'Astral Citadel · Fractured Starfall Abyss',
    objectiveKind: 'forge_t4_or_4trials',
    objectiveLabel: 'Forge a Tier-4+ relic or complete 4+ Breakthrough Trials',
    objectiveHintTab: 'forging',
    introLines: [
      {
        speaker: 'narrator',
        mood: 'cosmic',
        text: 'Above the floating spires of Astral Citadel, space itself bleeds violet starlight. Vaelen turns toward you; his voice arrives half a heartbeat late—warped by decades beside Chronosteel.',
      },
      {
        speaker: 'npc',
        npcId: 'vaelen-the-fractured-null',
        mood: 'ominous',
        text: 'They called me a pariah because village iron crumbled in my palms. Yet look upward—when Khor-Vael’s sky cracks open, village iron will not hold the stars in place.',
      },
      {
        speaker: 'npc',
        npcId: 'vaelen-the-fractured-null',
        mood: 'calm',
        text: 'Your late master was my expedition partner. They forged the golden seam in your heirloom anvil to trap the first Null-Spindle shard before it erased Ironhearth Hold. And me? I stopped at Level 98 because my fractured body would trigger a Paradox Collapse if I struck The Akashic Anvil alone.',
      },
      {
        speaker: 'player',
        mood: 'intense',
        text: 'Then no single race or guild was ever meant to fix the sky alone. We unite all five legendary smiths—the Grand Relay of Five Forges!',
      },
    ],
    completionLines: [
      {
        speaker: 'npc',
        npcId: 'vaelen-the-fractured-null',
        mood: 'warm',
        text: 'Your Tier-4 mastery holds steady even under void-pressure. Send the summons across every sea and crater—it is time to light the Singularity Anvil together.',
      },
    ],
    reward: {
      coins: 750,
      xp: 480,
      renown: 45,
      manaStones: 8,
      summary: '+750 Coins · +480 XP · +8 Mana Stones · +45 Renown',
    },
  },
  {
    id: 'ch4_2_grand_relay',
    act: 4,
    actTitle: 'ACT IV · FRACTURED SKIES',
    chapterCode: 'IV-2',
    title: 'The Grand Relay of Five Forges',
    subtitle: 'Uniting All Legends · Trial V (Forge-Ascendant)',
    recommendedLevel: 80,
    featuredNpcId: 'vaelen-the-fractured-null',
    featuredNpcName: NPC_CAST_META['vaelen-the-fractured-null'].name,
    featuredNpcRole: 'Forge-Ascendant · Astral Citadel',
    locationLabel: 'Singularity Anvil (T5) · Star-Watch',
    objectiveKind: 'ascendant_trial5',
    objectiveLabel: 'Clear Breakthrough Trial V (Vaelen) or forge a Legendary/Mythos+ T4–T5 relic',
    objectiveHintTab: 'quests',
    introLines: [
      {
        speaker: 'narrator',
        mood: 'cosmic',
        text: 'For the first time in five Ages, the five feuding pillars of Khor-Vael stand around one Singularity Anvil—heat, rune, tide, gear, and golden repair converging into a single cadence.',
      },
      {
        speaker: 'npc',
        npcId: 'magnar-iron-lung',
        mood: 'intense',
        text: 'Adamantite-Tungsten frame is poured! Hey... Unit-00. Your gravity suspension rings actually held at four thousand degrees. You kept your promise to those miners, old friend.',
      },
      {
        speaker: 'npc',
        npcId: 'unit-00-the-clockwork-heretic',
        mood: 'warm',
        text: 'Acoustic anomaly detected in my chest-core... I believe mortals call it "relief", Magnar. Nerissa—inject the Abyssal Cryo-Brine in 3... 2... 1!',
      },
      {
        speaker: 'npc',
        npcId: 'nerissa-of-the-atoll',
        mood: 'warm',
        text: 'Pressure locked! Lyraen, the metal is singing—carve the Fulgurite-Gold circuit before the star-rift closes!',
      },
      {
        speaker: 'npc',
        npcId: 'lyraen-of-the-spire',
        mood: 'calm',
        text: 'Ten Runes aligned in perfect harmony! Borin, apprentice—seal the final seam!',
      },
      {
        speaker: 'npc',
        npcId: 'borin-anvil-heart-kael',
        mood: 'warm',
        text: 'Close your eyes on the last three strikes, kid. Listen to the whole world answering your hammer.',
      },
    ],
    completionLines: [
      {
        speaker: 'npc',
        npcId: 'vaelen-the-fractured-null',
        mood: 'cosmic',
        text: 'A sixth star just ignited in the Forge Constellation. You are now Forge-Ascendant. Beyond this star-curtain waits The Akashic Anvil—and Valkor, The First Smith.',
      },
    ],
    reward: {
      coins: 1100,
      xp: 700,
      renown: 65,
      stoneId: 'void_essence',
      stoneAmount: 2,
      summary: '+1,100 Coins · +700 XP · +2 Void Essence · +65 Renown',
    },
  },

  // =========================================================================
  // ACT V — THE AKASHIC ANVIL (LVL 91–100 · GRAND FINALE)
  // =========================================================================
  {
    id: 'ch5_1_akashic_trial',
    act: 5,
    actTitle: 'ACT V · THE AKASHIC ANVIL',
    chapterCode: 'V-1',
    title: 'Heir of the First Spark',
    subtitle: 'Grand Finale · The Law Written in Fire',
    recommendedLevel: 95,
    featuredNpcId: 'valkor-the-first-smith',
    featuredNpcName: NPC_CAST_META['valkor-the-first-smith'].name,
    featuredNpcRole: 'Primordial Sovereign · God of Blacksmiths',
    locationLabel: 'The Akashic Anvil · Beyond the Star-Curtain',
    objectiveKind: 'apex_finale',
    objectiveLabel: 'Stand before Valkor & forge your Final Law (clear Trial VI/VII or reach Lvl 50+ / Sandbox)',
    objectiveHintTab: 'quests',
    introLines: [
      {
        speaker: 'narrator',
        mood: 'cosmic',
        text: 'You step beyond the star-curtain into a silent expanse of obsidian and molten starlight. At its center burns The Akashic Anvil—and before it stands Valkor, crowned in eternal flame.',
      },
      {
        speaker: 'npc',
        npcId: 'valkor-the-first-smith',
        mood: 'cosmic',
        text: 'Do not show me how sharp your blade is, mortal child. Show me what you were willing to sacrifice when the fire demanded an equal price—and then I shall listen to your hammer.',
      },
      {
        speaker: 'npc',
        npcId: 'valkor-the-first-smith',
        mood: 'intense',
        text: 'I stepped back from Khor-Vael not from weariness, but so mortals might learn that limits give birth to creativity. Every solution is temporary; every age cracks anew. Strike The Akashic Anvil now—and proclaim the Law of Age VI!',
      },
    ],
    choice: {
      choiceKey: 'act5_final_law',
      prompt: 'Strike The Akashic Anvil — Which Law will you forge into Khor-Vael’s eternity?',
      options: [
        {
          id: 'golden_seam',
          label: 'The Golden Seam (True Kintsugi Ending)',
          sublabel: '"We will not hide our cracks—we will mend the sky with living gold and keep creating forever."',
          consequenceTag: 'ENDING I · Heir of Living Creation',
          tone: 'gold',
          effect: {
            coins: 2500,
            manaStones: 15,
            renown: 100,
            endingId: 'golden_seam',
            summary: 'ENDING I UNLOCKED: The Golden Seam · +2,500c · +15 Mana Stones',
          },
          replyLines: [
            {
              speaker: 'npc',
              npcId: 'valkor-the-first-smith',
              mood: 'warm',
              text: 'Heh... Borin’s lesson echoed even to the edge of creation. Then let the sky wear its golden scar with pride. Go forth, Heir of the First Spark!',
            },
          ],
        },
        {
          id: 'unbroken_law',
          label: 'The Unbroken Law (Absolute Purity Ending)',
          sublabel: '"Restore the Five Primordial Anchors in 0% compromise and seal the sky in lasting peace."',
          consequenceTag: 'ENDING II · Keeper of the Five Anchors',
          tone: 'teal',
          effect: {
            coins: 2500,
            manaStones: 15,
            renown: 100,
            endingId: 'unbroken_law',
            summary: 'ENDING II UNLOCKED: The Unbroken Law · +2,500c · +15 Mana Stones',
          },
          replyLines: [
            {
              speaker: 'npc',
              npcId: 'valkor-the-first-smith',
              mood: 'cosmic',
              text: 'Pure discipline. Zero compromise. The Five Unforged lock back into the pillars of heaven—may a thousand quiet summers honor your restraint.',
            },
          ],
        },
        {
          id: 'singing_horizon',
          label: 'The Singing Horizon (Endless Invention Ending)',
          sublabel: '"Keep the Star-Rift open by clockwork, tide, and rune—let every race forge beyond the horizon!"',
          consequenceTag: 'ENDING III · Architect of Age VI',
          tone: 'amber',
          effect: {
            coins: 2500,
            manaStones: 15,
            renown: 100,
            endingId: 'singing_horizon',
            summary: 'ENDING III UNLOCKED: The Singing Horizon · +2,500c · +15 Mana Stones',
          },
          replyLines: [
            {
              speaker: 'npc',
              npcId: 'valkor-the-first-smith',
              mood: 'warm',
              text: 'Bold beyond measure! You refuse the walls I built and forge wings instead. Show me what marvels Age VI shall birth!',
            },
          ],
        },
        {
          id: 'ashen_crown',
          label: 'The Ashen Crown (Forbidden Sovereign Ending)',
          sublabel: '"Step aside, First Smith. By Calamity and forbidden fire, I claim the Akashic Anvil myself!"',
          consequenceTag: 'ENDING IV · Sovereign of Ruin & Ember',
          tone: 'danger',
          effect: {
            coins: 3500,
            manaStones: 20,
            suspicionDelta: 50,
            endingId: 'ashen_crown',
            summary: 'ENDING IV UNLOCKED: The Ashen Crown · +3,500c · +20 Mana Stones',
          },
          replyLines: [
            {
              speaker: 'npc',
              npcId: 'valkor-the-first-smith',
              mood: 'ominous',
              text: 'So be it. Take the Crown of the First Spark—and learn how heavy a burning world rests upon solitary shoulders.',
            },
          ],
        },
      ],
    },
    completionLines: [
      {
        speaker: 'narrator',
        mood: 'cosmic',
        text: 'Your final strike rings across every forge, mine, spire, and ocean trench in Khor-Vael. Your name is inscribed permanently into the World Singularity Registry—yet the hearth never truly goes cold.',
      },
    ],
    reward: {
      coins: 2000,
      xp: 1000,
      renown: 100,
      manaStones: 10,
      summary: '+2,000 Coins · +1,000 XP · +10 Mana Stones · Title: Heir of the First Spark',
    },
  },
];

export function getStoryChapterById(id: string): StoryChapterDef {
  return STORY_CHAPTERS.find((c) => c.id === id) ?? STORY_CHAPTERS[0];
}

export function getNextStoryChapterId(currentId: string): string | null {
  const idx = STORY_CHAPTERS.findIndex((c) => c.id === currentId);
  if (idx < 0 || idx + 1 >= STORY_CHAPTERS.length) return null;
  return STORY_CHAPTERS[idx + 1].id;
}

/**
 * Returns the full Intro Dialogue sequence for a chapter, dynamically weaving in
 * the player's chosen Race Origin dialogue in Chapter 1.1!
 */
export function getChapterIntroLines(
  chapter: StoryChapterDef,
  race: RaceId
): StoryDialogueLine[] {
  if (chapter.id === 'ch1_1_first_toll') {
    const origin = RACIAL_ORIGIN_LINES[race] ?? RACIAL_ORIGIN_LINES.human;
    return [chapter.introLines[0], ...origin, ...chapter.introLines.slice(1)];
  }
  return chapter.introLines;
}

export interface StoryObjectiveEval {
  done: boolean;
  progressLabel: string;
}

/**
 * Live evaluator tying every narrative chapter directly to actual gameplay progress!
 */
export function evaluateStoryObjective(
  chapter: StoryChapterDef,
  snap: {
    level: number;
    sandboxUnlockAll: boolean;
    forgedCount: number;
    learnedBlueprintIds: string[];
    sketchInsight: number;
    renown: number;
    completedTrialIds: string[];
    recentExpeditionLogsCount: number;
    totalOreAndIngotActivity: number;
    armory: ArmoryItem[];
  }
): StoryObjectiveEval {
  if (snap.sandboxUnlockAll) {
    return { done: true, progressLabel: 'SANDBOX READY' };
  }
  switch (chapter.objectiveKind) {
    case 'study_or_draft': {
      const studied = snap.sketchInsight > 30 || snap.learnedBlueprintIds.length > 4;
      return {
        done: studied,
        progressLabel: studied
          ? 'Theory studied!'
          : `Study at Home Desk (Insight ${snap.sketchInsight} / Blueprints ${snap.learnedBlueprintIds.length})`,
      };
    }
    case 'forge_first_item': {
      const intact = snap.armory.filter((a) => a.grade !== 'SLAG').length;
      return {
        done: intact >= 1,
        progressLabel: intact >= 1 ? `${intact} weapon forged` : '0 / 1 intact weapon forged',
      };
    }
    case 'mine_or_smelt': {
      const done = snap.totalOreAndIngotActivity >= 1;
      return {
        done,
        progressLabel: done ? 'Ore / Ingot secured' : 'Mine once or smelt 1 ingot',
      };
    }
    case 'grade_a_or_trial1': {
      const hasA = snap.armory.some((a) => a.grade === 'A' || a.grade === 'S');
      const clearedT1 = snap.completedTrialIds.includes('trial-1-borin');
      return {
        done: hasA || clearedT1,
        progressLabel: clearedT1
          ? 'Trial I Cleared'
          : hasA
          ? 'Grade A+ masterpiece ready'
          : 'Forge Grade A+ or clear Trial I',
      };
    }
    case 'expedition_or_renown25': {
      const done = snap.recentExpeditionLogsCount >= 1 || snap.renown >= 25;
      return {
        done,
        progressLabel: done
          ? `Proved (Renown ${snap.renown})`
          : `Expeditions ${snap.recentExpeditionLogsCount}/1 or Renown ${snap.renown}/25`,
      };
    }
    case 'forge_t2_or_trial2': {
      const hasT2 = snap.armory.some(
        (a) => a.grade !== 'SLAG' && (a.thermalTier >= 2 || a.affinity !== 'None')
      );
      const cleared = snap.completedTrialIds.length >= 2;
      return {
        done: hasT2 || cleared,
        progressLabel: hasT2 || cleared ? 'Tier-2 / Affinity Ready' : 'Forge T2+ or Enchanted weapon',
      };
    }
    case 'reach_t3_or_trial3': {
      const hasT3 = snap.armory.some((a) => a.grade !== 'SLAG' && a.thermalTier >= 3);
      const cleared = snap.completedTrialIds.length >= 3;
      return {
        done: hasT3 || cleared,
        progressLabel: hasT3 || cleared ? 'Tier-3 Masterwork Ready' : 'Forge T3+ item or clear 3 Trials',
      };
    }
    case 'dual_alloy_or_trial4': {
      const hasAlloyOrTemper = snap.armory.some(
        (a) => a.grade !== 'SLAG' && (Boolean(a.secondaryMetalId) || (a.temperLevel ?? 0) >= 5)
      );
      const cleared = snap.completedTrialIds.length >= 4;
      return {
        done: hasAlloyOrTemper || cleared,
        progressLabel:
          hasAlloyOrTemper || cleared
            ? 'Anomaly / Tempered Ready'
            : 'Forge Dual-Alloy or Temper +5',
      };
    }
    case 'forge_t4_or_4trials': {
      const hasT4 = snap.armory.some((a) => a.grade !== 'SLAG' && a.thermalTier >= 4);
      const cleared = snap.completedTrialIds.length >= 4;
      return {
        done: hasT4 || cleared,
        progressLabel: hasT4 || cleared ? 'Tier-4 Singularity Ready' : 'Forge T4+ relic or 4 Trials',
      };
    }
    case 'ascendant_trial5': {
      const hasMythic = snap.armory.some(
        (a) =>
          a.grade !== 'SLAG' &&
          a.thermalTier >= 4 &&
          ['Legendary', 'Mythos', 'Godly', 'Cosmic'].includes(a.result.rarity)
      );
      const cleared = snap.completedTrialIds.length >= 5;
      return {
        done: hasMythic || cleared,
        progressLabel:
          hasMythic || cleared ? 'Forge-Ascendant Ready' : 'Clear 5 Trials or forge Legendary T4+',
      };
    }
    case 'apex_finale': {
      const done = snap.completedTrialIds.length >= 6 || snap.level >= 50;
      return {
        done,
        progressLabel: done
          ? 'Akashic Anvil Open!'
          : `Trials ${snap.completedTrialIds.length}/6 or Lvl ${snap.level}/50`,
      };
    }
  }
}
