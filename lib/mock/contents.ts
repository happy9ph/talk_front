// DONNEES DE DEMONSTRATION. Contenus fictifs (titres, descriptions, dates, durees) destines a tester l'interface.
// Ils seront remplaces par les donnees du backend sans modifier les pages (voir lib/services).
// Le lecteur video affiche une video YouTube publique de test (DEMO_YOUTUBE_ID), sans lien avec le titre affiche.
import { DEMO_YOUTUBE_ID } from "@/lib/config";
import type { LocalizedContent, LocalizedText } from "@/lib/types/content";

const t = (fr: string, en: string, sw: string): LocalizedText => ({ fr, en, sw });
const yt = DEMO_YOUTUBE_ID;

export const MOCK_CONTENTS: LocalizedContent[] = [
  // ---------- Videos ----------
  {
    id: "v1", slug: "walking-in-the-light", show: "come-close-to-god", type: "video", tone: 0, featured: true, isDemo: true,
    title: t("Marcher dans la lumière", "Walking in the Light", "Kutembea Nuruni"),
    description: t(
      "Un message éditorial sur la cohérence entre ce que l'on croit et ce que l'on vit, inspiré de 1 Jean 1.",
      "An editorial message on living what we believe, inspired by 1 John 1.",
      "Ujumbe kuhusu kuishi kile tunachokiamini, ukichochewa na 1 Yohana 1.",
    ),
    categories: ["faith", "discipleship"], language: "fr", subtitles: ["en", "sw"], durationSeconds: 1520,
    publishedAt: "2026-11-28", speaker: "speaker-a", youtubeId: yt,
  },
  {
    id: "v2", slug: "talk-the-talk-presentation", show: "bridging-the-gap", type: "video", tone: 1, isDemo: true,
    title: t("Talk The Talk en trois minutes", "Talk The Talk in Three Minutes", "Talk The Talk kwa Dakika Tatu"),
    description: t(
      "Présentation du média : sa mission, ses formats et ses trois langues.",
      "An introduction to the media platform: its mission, formats and three languages.",
      "Utangulizi wa jukwaa: dhamira yake, aina za maudhui na lugha zake tatu.",
    ),
    categories: ["faith"], language: "en", subtitles: ["fr", "sw"], durationSeconds: 184,
    publishedAt: "2026-11-20", youtubeId: yt,
  },
  {
    id: "v3", slug: "worship-night-highlights", show: "come-close-to-god", type: "video", tone: 3, isDemo: true,
    title: t("Soirée de louange : les temps forts", "Worship Night Highlights", "Usiku wa Kuabudu: Matukio Muhimu"),
    description: t(
      "Extraits d'une soirée de louange et de prière, entre chants et témoignages.",
      "Highlights from an evening of worship and prayer, with songs and testimonies.",
      "Vipande vya jioni ya kuabudu na maombi, pamoja na nyimbo na shuhuda.",
    ),
    categories: ["worship", "prayer"], language: "sw", subtitles: ["fr", "en"], durationSeconds: 742,
    publishedAt: "2026-10-30", youtubeId: yt,
  },
  {
    id: "v4", slug: "hope-in-the-city", show: "do-it-anyway", type: "video", tone: 5, isDemo: true,
    title: t("L'espérance dans la ville", "Hope in the City", "Tumaini Mjini"),
    description: t(
      "Reportage court sur des initiatives d'entraide portées par des croyants en milieu urbain.",
      "A short report on community initiatives led by believers in the city.",
      "Taarifa fupi kuhusu juhudi za kusaidiana zinazoongozwa na waumini mjini.",
    ),
    categories: ["hope", "family"], language: "fr", subtitles: ["en"], durationSeconds: 615,
    publishedAt: "2026-09-18", youtubeId: yt,
  },
  {
    id: "v5", slug: "a-testimony-of-grace", show: "do-it-anyway", type: "video", tone: 2, isDemo: true,
    title: t("Un témoignage de grâce", "A Testimony of Grace", "Ushuhuda wa Neema"),
    description: t(
      "Le récit d'un parcours de foi, des doutes jusqu'à la paix retrouvée.",
      "A personal journey of faith, from doubt to renewed peace.",
      "Safari ya imani, kutoka mashaka hadi amani iliyorejea.",
    ),
    categories: ["grace", "hope"], language: "en", subtitles: ["fr"], durationSeconds: 958,
    publishedAt: "2026-08-02", youtubeId: yt,
  },

  // ---------- Predications ----------
  {
    id: "p1", slug: "the-power-of-forgiveness", show: "do-it-anyway", type: "preaching", tone: 0, featured: true, isDemo: true,
    title: t("La puissance du pardon", "The Power of Forgiveness", "Nguvu ya Msamaha"),
    description: t(
      "Pourquoi le pardon libère celui qui l'accorde autant que celui qui le reçoit. Prédication sur Matthieu 18.",
      "Why forgiveness frees the one who gives it as much as the one who receives it. A sermon on Matthew 18.",
      "Kwa nini msamaha humweka huru anayeutoa kama vile anayeupokea. Mahubiri kutoka Mathayo 18.",
    ),
    categories: ["grace", "discipleship"], language: "fr", subtitles: ["en", "sw"], durationSeconds: 2710,
    publishedAt: "2026-11-23", speaker: "speaker-a", youtubeId: yt,
  },
  {
    id: "p2", slug: "standing-firm-in-trials", show: "do-it-anyway", type: "preaching", tone: 4, featured: true, isDemo: true,
    title: t("Tenir ferme dans l'épreuve", "Standing Firm in Trials", "Kusimama Imara Katika Majaribu"),
    description: t(
      "Une prédication sur la persévérance, à partir de Jacques 1.",
      "A sermon on perseverance, from James 1.",
      "Mahubiri kuhusu uvumilivu, kutoka Yakobo 1.",
    ),
    categories: ["faith", "hope"], language: "sw", subtitles: ["fr", "en"], durationSeconds: 2385,
    publishedAt: "2026-11-09", speaker: "speaker-c", youtubeId: yt,
  },
  {
    id: "p3", slug: "a-house-built-on-the-rock", show: "bridging-the-gap", type: "preaching", tone: 1, isDemo: true,
    title: t("Une maison bâtie sur le roc", "A House Built on the Rock", "Nyumba Iliyojengwa Mwambani"),
    description: t(
      "Construire sa vie et sa famille sur la Parole : une lecture de Matthieu 7.",
      "Building our lives and families on the Word: a reading of Matthew 7.",
      "Kujenga maisha na familia juu ya Neno: tafakari ya Mathayo 7.",
    ),
    categories: ["family", "faith"], language: "en", subtitles: ["fr"], durationSeconds: 2190,
    publishedAt: "2026-10-26", speaker: "speaker-c", youtubeId: yt,
  },
  {
    id: "p4", slug: "called-to-pray", show: "come-close-to-god", type: "preaching", tone: 3, isDemo: true,
    title: t("Appelés à prier", "Called to Pray", "Tumeitwa Kuomba"),
    description: t(
      "La prière comme respiration de la vie chrétienne. Prédication sur Luc 11.",
      "Prayer as the breath of Christian life. A sermon on Luke 11.",
      "Maombi kama pumzi ya maisha ya Kikristo. Mahubiri kutoka Luka 11.",
    ),
    categories: ["prayer"], language: "fr", subtitles: ["sw"], durationSeconds: 1980,
    publishedAt: "2026-10-12", speaker: "speaker-a", youtubeId: yt,
  },
  {
    id: "p5", slug: "joy-that-remains", show: "do-it-anyway", type: "preaching", tone: 5, isDemo: true,
    title: t("Une joie qui demeure", "A Joy That Remains", "Furaha Inayodumu"),
    description: t(
      "La joie chrétienne ne dépend pas des circonstances. Prédication sur Philippiens 4.",
      "Christian joy does not depend on circumstances. A sermon on Philippians 4.",
      "Furaha ya Kikristo haitegemei hali. Mahubiri kutoka Wafilipi 4.",
    ),
    categories: ["hope", "worship"], language: "sw", subtitles: ["en"], durationSeconds: 2460,
    publishedAt: "2026-09-21", speaker: "speaker-c", youtubeId: yt,
  },
  {
    id: "p6", slug: "the-good-shepherd", type: "preaching", tone: 2, isDemo: true,
    title: t("Le bon berger", "The Good Shepherd", "Mchungaji Mwema"),
    description: t(
      "Être connu, guidé et protégé : une méditation sur Jean 10.",
      "Known, guided and protected: a meditation on John 10.",
      "Kujulikana, kuongozwa na kulindwa: tafakari ya Yohana 10.",
    ),
    categories: ["grace", "faith"], language: "en", subtitles: ["fr", "sw"], durationSeconds: 2040,
    publishedAt: "2026-08-31", speaker: "speaker-a", youtubeId: yt,
  },

  // ---------- Enseignements ----------
  {
    id: "t1", slug: "reading-the-bible-well", show: "bridging-the-gap", type: "teaching", tone: 1, featured: true, isDemo: true,
    title: t("Bien lire la Bible", "Reading the Bible Well", "Kusoma Biblia Vizuri"),
    description: t(
      "Repères simples pour lire un texte biblique dans son contexte : auteur, destinataires, genre littéraire.",
      "Simple keys for reading a Bible passage in context: author, audience and literary genre.",
      "Funguo rahisi za kusoma kifungu cha Biblia katika muktadha wake: mwandishi, wasomaji na aina ya maandishi.",
    ),
    categories: ["discipleship"], language: "fr", subtitles: ["en", "sw"], durationSeconds: 1860,
    publishedAt: "2026-11-25", speaker: "speaker-b", youtubeId: yt,
  },
  {
    id: "t2", slug: "what-is-grace", type: "teaching", tone: 3, isDemo: true,
    title: t("Qu'est-ce que la grâce ?", "What Is Grace?", "Neema ni Nini?"),
    description: t(
      "Un enseignement clair sur la grâce de Dieu, à partir d'Éphésiens 2.",
      "A clear teaching on God's grace, from Ephesians 2.",
      "Fundisho wazi kuhusu neema ya Mungu, kutoka Waefeso 2.",
    ),
    categories: ["grace"], language: "en", subtitles: ["fr", "sw"], durationSeconds: 1430,
    publishedAt: "2026-11-02", speaker: "speaker-b", youtubeId: yt,
  },
  {
    id: "t3", slug: "the-lords-prayer", show: "come-close-to-god", type: "teaching", tone: 0, isDemo: true,
    title: t("Le Notre Père, phrase par phrase", "The Lord's Prayer, Line by Line", "Sala ya Bwana, Mstari kwa Mstari"),
    description: t(
      "Comprendre chaque demande de la prière enseignée par Jésus.",
      "Understanding each request in the prayer Jesus taught.",
      "Kuelewa kila ombi katika sala aliyofundisha Yesu.",
    ),
    categories: ["prayer", "discipleship"], language: "sw", subtitles: ["fr", "en"], durationSeconds: 2120,
    publishedAt: "2026-10-19", speaker: "speaker-b", youtubeId: yt,
  },
  {
    id: "t4", slug: "faith-and-family", show: "bridging-the-gap", type: "teaching", tone: 4, isDemo: true,
    title: t("Transmettre la foi en famille", "Passing On Faith at Home", "Kurithisha Imani Nyumbani"),
    description: t(
      "Des pistes concrètes pour parler de Dieu avec ses enfants au quotidien.",
      "Practical ideas for talking about God with your children every day.",
      "Mawazo ya vitendo ya kuzungumza kuhusu Mungu na watoto kila siku.",
    ),
    categories: ["family"], language: "fr", subtitles: ["en"], durationSeconds: 1690,
    publishedAt: "2026-09-28", speaker: "speaker-a", youtubeId: yt,
  },
  {
    id: "t5", slug: "worship-beyond-songs", show: "come-close-to-god", type: "teaching", tone: 5, isDemo: true,
    title: t("L'adoration, plus qu'un chant", "Worship Beyond Songs", "Kuabudu Zaidi ya Nyimbo"),
    description: t(
      "L'adoration comme manière de vivre, selon Romains 12.",
      "Worship as a way of life, according to Romans 12.",
      "Kuabudu kama mtindo wa maisha, kulingana na Warumi 12.",
    ),
    categories: ["worship"], language: "en", subtitles: ["fr", "sw"], durationSeconds: 1515,
    publishedAt: "2026-09-07", speaker: "speaker-b", youtubeId: yt,
  },
  {
    id: "t6", slug: "first-steps-of-faith", show: "bridging-the-gap", type: "teaching", tone: 2, isDemo: true,
    title: t("Premiers pas dans la foi", "First Steps of Faith", "Hatua za Kwanza za Imani"),
    description: t(
      "Un parcours pour celles et ceux qui découvrent la foi chrétienne.",
      "A pathway for those discovering the Christian faith.",
      "Mwongozo kwa wale wanaoanza kuifahamu imani ya Kikristo.",
    ),
    categories: ["faith", "youth"], language: "fr", subtitles: ["en", "sw"], durationSeconds: 1275,
    publishedAt: "2026-08-17", speaker: "speaker-c", youtubeId: yt,
  },

  // ---------- Podcasts (sans fichier audio : aucun flux n'est simule) ----------
  {
    id: "c1", slug: "faith-at-work", type: "podcast", tone: 2, series: "faith-everyday", episode: 1, isDemo: true,
    title: t("La foi au travail", "Faith at Work", "Imani Kazini"),
    description: t(
      "Comment rester intègre et serein dans son environnement professionnel.",
      "How to stay honest and at peace in your workplace.",
      "Jinsi ya kubaki mwadilifu na mwenye amani mahali pa kazi.",
    ),
    categories: ["faith", "discipleship"], language: "fr", durationSeconds: 1950,
    publishedAt: "2026-11-14", speaker: "speaker-d",
  },
  {
    id: "c2", slug: "rest-and-sabbath", type: "podcast", tone: 2, series: "faith-everyday", episode: 2, isDemo: true,
    title: t("Le repos, un don de Dieu", "Rest as God's Gift", "Pumziko, Zawadi ya Mungu"),
    description: t(
      "Retrouver un rythme de vie sain dans un monde qui ne s'arrête jamais.",
      "Finding a healthy rhythm of life in a world that never stops.",
      "Kupata mdundo mzuri wa maisha katika dunia isiyosimama.",
    ),
    categories: ["hope"], language: "fr", durationSeconds: 2240,
    publishedAt: "2026-11-21", speaker: "speaker-d",
  },
  {
    id: "c3", slug: "money-and-generosity", type: "podcast", tone: 2, series: "faith-everyday", episode: 3, isDemo: true,
    title: t("Argent et générosité", "Money and Generosity", "Fedha na Ukarimu"),
    description: t(
      "Une conversation franche sur la gestion de l'argent et le partage.",
      "A frank conversation about managing money and sharing.",
      "Mazungumzo ya wazi kuhusu kusimamia fedha na kushirikiana.",
    ),
    categories: ["discipleship", "family"], language: "en", durationSeconds: 2075,
    publishedAt: "2026-11-30", speaker: "speaker-d",
  },
  {
    id: "c4", slug: "doubts-and-faith", type: "podcast", tone: 4, series: "young-questions", episode: 1, isDemo: true,
    title: t("A-t-on le droit de douter ?", "Is It Okay to Doubt?", "Je, Ni Sawa Kuwa na Mashaka?"),
    description: t(
      "Des jeunes parlent de leurs doutes et de la manière dont leur foi a grandi.",
      "Young people talk about their doubts and how their faith has grown.",
      "Vijana wanazungumza kuhusu mashaka yao na jinsi imani yao ilivyokua.",
    ),
    categories: ["youth", "faith"], language: "sw", durationSeconds: 1680,
    publishedAt: "2026-10-24", speaker: "speaker-d",
  },
  {
    id: "c5", slug: "friendships-that-build", type: "podcast", tone: 4, series: "young-questions", episode: 2, isDemo: true,
    title: t("Des amitiés qui construisent", "Friendships That Build Up", "Urafiki Unaojenga"),
    description: t(
      "Choisir ses amis, poser des limites et encourager les autres.",
      "Choosing friends, setting boundaries and encouraging others.",
      "Kuchagua marafiki, kuweka mipaka na kuwatia wengine moyo.",
    ),
    categories: ["youth", "family"], language: "sw", durationSeconds: 1520,
    publishedAt: "2026-11-07", speaker: "speaker-d",
  },

  // ---------- Bible Stories ----------
  {
    id: "b1", slug: "david-and-goliath", type: "bible-story", tone: 5, featured: true, aiGenerated: true, isDemo: true,
    title: t("David et Goliath", "David and Goliath", "Daudi na Goliathi"),
    description: t(
      "Le jeune berger face au géant : un récit sur la confiance en Dieu. Illustrations générées avec l'aide de l'IA.",
      "The young shepherd faces the giant: a story about trusting God. Illustrations created with the help of AI.",
      "Mchungaji kijana mbele ya jitu: hadithi ya kumtumaini Mungu. Michoro imetengenezwa kwa msaada wa AI.",
    ),
    categories: ["faith", "youth"], language: "fr", subtitles: ["en", "sw"], durationSeconds: 412,
    publishedAt: "2026-11-27", bibleReference: "1 Samuel 17", youtubeId: yt,
  },
  {
    id: "b2", slug: "noah-and-the-ark", type: "bible-story", tone: 1, isDemo: true,
    title: t("Noé et l'arche", "Noah and the Ark", "Nuhu na Safina"),
    description: t(
      "L'histoire de Noé, de la construction de l'arche à la promesse de l'arc-en-ciel.",
      "Noah's story, from building the ark to the promise of the rainbow.",
      "Hadithi ya Nuhu, tangu kujenga safina hadi ahadi ya upinde wa mvua.",
    ),
    categories: ["faith", "hope"], language: "en", subtitles: ["fr", "sw"], durationSeconds: 365,
    publishedAt: "2026-11-13", bibleReference: "Genèse / Genesis / Mwanzo 6–9", youtubeId: yt,
  },
  {
    id: "b3", slug: "the-prodigal-son", type: "bible-story", tone: 3, aiGenerated: true, isDemo: true,
    title: t("Le fils prodigue", "The Prodigal Son", "Mwana Mpotevu"),
    description: t(
      "La parabole d'un père qui attend et accueille. Narration illustrée avec l'aide de l'IA.",
      "The parable of a father who waits and welcomes. Illustrated narration created with the help of AI.",
      "Mfano wa baba anayesubiri na kupokea. Masimulizi yenye michoro iliyotengenezwa kwa msaada wa AI.",
    ),
    categories: ["grace", "family"], language: "sw", subtitles: ["fr", "en"], durationSeconds: 298,
    publishedAt: "2026-10-29", bibleReference: "Luc / Luke / Luka 15:11-32", youtubeId: yt,
  },
  {
    id: "b4", slug: "daniel-in-the-lions-den", type: "bible-story", tone: 0, isDemo: true,
    title: t("Daniel dans la fosse aux lions", "Daniel in the Lions' Den", "Danieli katika Tundu la Simba"),
    description: t(
      "La fidélité de Daniel dans la prière, même face au danger.",
      "Daniel's faithfulness in prayer, even in the face of danger.",
      "Uaminifu wa Danieli katika maombi, hata mbele ya hatari.",
    ),
    categories: ["prayer", "faith"], language: "fr", subtitles: ["en"], durationSeconds: 340,
    publishedAt: "2026-10-08", bibleReference: "Daniel 6", youtubeId: yt,
  },
  {
    id: "b5", slug: "the-good-samaritan", type: "bible-story", tone: 4, isDemo: true,
    title: t("Le bon Samaritain", "The Good Samaritan", "Msamaria Mwema"),
    description: t(
      "Qui est mon prochain ? La réponse de Jésus en une histoire.",
      "Who is my neighbour? Jesus answers with a story.",
      "Jirani yangu ni nani? Yesu anajibu kwa hadithi.",
    ),
    categories: ["grace", "discipleship"], language: "en", subtitles: ["fr", "sw"], durationSeconds: 276,
    publishedAt: "2026-09-14", bibleReference: "Luc / Luke / Luka 10:25-37", youtubeId: yt,
  },
  {
    id: "b6", slug: "jonah-and-the-great-fish", type: "bible-story", tone: 2, aiGenerated: true, isDemo: true,
    title: t("Jonas et le grand poisson", "Jonah and the Great Fish", "Yona na Samaki Mkubwa"),
    description: t(
      "Un prophète qui fuit, un Dieu qui pardonne. Illustrations générées avec l'aide de l'IA.",
      "A prophet who runs away, a God who forgives. Illustrations created with the help of AI.",
      "Nabii anayekimbia, Mungu anayesamehe. Michoro imetengenezwa kwa msaada wa AI.",
    ),
    categories: ["grace", "hope"], language: "sw", subtitles: ["fr", "en"], durationSeconds: 318,
    publishedAt: "2026-08-24", bibleReference: "Jonas / Jonah / Yona 1–4", youtubeId: yt,
  },
];

/** Configuration editoriale de la page d'accueil (aucun texte disperse dans les composants). */
export const MOCK_HOME = {
  heroSlugs: ["walking-in-the-light", "the-power-of-forgiveness", "david-and-goliath"],
  featuredSlug: "standing-firm-in-trials",
  collections: [
    {
      slug: "start-here",
      title: t("Pour commencer", "Start Here", "Anza Hapa"),
      description: t(
        "Trois contenus pour découvrir Talk The Talk.",
        "Three pieces to get to know Talk The Talk.",
        "Maudhui matatu ya kukujulisha Talk The Talk.",
      ),
      slugs: ["talk-the-talk-presentation", "first-steps-of-faith", "reading-the-bible-well"],
    },
    {
      slug: "learning-to-pray",
      title: t("Apprendre à prier", "Learning to Pray", "Kujifunza Kuomba"),
      description: t(
        "Une sélection autour de la prière, entre prédication, enseignement et récit biblique.",
        "A selection on prayer: a sermon, a teaching and a Bible story.",
        "Uteuzi kuhusu maombi: mahubiri, fundisho na hadithi ya Biblia.",
      ),
      slugs: ["called-to-pray", "the-lords-prayer", "daniel-in-the-lions-den"],
    },
  ],
};
