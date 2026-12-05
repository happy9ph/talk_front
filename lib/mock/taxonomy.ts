// DONNEES DE DEMONSTRATION. Themes, intervenants et series fictifs, en attendant les donnees validees du backend.
// Les intervenants ne representent aucune personne reelle.
import type { LocalizedText } from "@/lib/types/content";

const t = (fr: string, en: string, sw: string): LocalizedText => ({ fr, en, sw });

export const MOCK_CATEGORIES: { slug: string; name: LocalizedText }[] = [
  { slug: "faith", name: t("Foi", "Faith", "Imani") },
  { slug: "prayer", name: t("Prière", "Prayer", "Maombi") },
  { slug: "hope", name: t("Espérance", "Hope", "Tumaini") },
  { slug: "family", name: t("Famille", "Family", "Familia") },
  { slug: "worship", name: t("Adoration", "Worship", "Kuabudu") },
  { slug: "discipleship", name: t("Vie de disciple", "Discipleship", "Ufuasi") },
  { slug: "grace", name: t("Grâce", "Grace", "Neema") },
  { slug: "youth", name: t("Jeunesse", "Youth", "Vijana") },
];

export const MOCK_SPEAKERS: { slug: string; name: string; role: LocalizedText }[] = [
  { slug: "speaker-a", name: "Intervenant A", role: t("Pasteur invité (démo)", "Guest pastor (demo)", "Mchungaji mgeni (onyesho)") },
  { slug: "speaker-b", name: "Intervenante B", role: t("Enseignante biblique (démo)", "Bible teacher (demo)", "Mwalimu wa Biblia (onyesho)") },
  { slug: "speaker-c", name: "Intervenant C", role: t("Prédicateur invité (démo)", "Guest preacher (demo)", "Mhubiri mgeni (onyesho)") },
  { slug: "speaker-d", name: "Intervenante D", role: t("Animatrice de podcast (démo)", "Podcast host (demo)", "Mtangazaji wa podikasti (onyesho)") },
];

export const MOCK_SERIES: { slug: string; title: LocalizedText; description: LocalizedText; tone: number }[] = [
  {
    slug: "faith-everyday",
    title: t("La foi au quotidien", "Faith in Everyday Life", "Imani katika Maisha ya Kila Siku"),
    description: t(
      "Des conversations simples sur la manière de vivre sa foi au travail, en famille et dans la ville.",
      "Simple conversations about living out faith at work, at home and in the city.",
      "Mazungumzo rahisi kuhusu kuishi imani kazini, nyumbani na mjini.",
    ),
    tone: 2,
  },
  {
    slug: "young-questions",
    title: t("Questions de jeunes", "Young People Ask", "Maswali ya Vijana"),
    description: t(
      "Les questions que se posent les jeunes croyants, abordées sans détour et avec bienveillance.",
      "The questions young believers ask, answered honestly and with care.",
      "Maswali ambayo vijana waumini hujiuliza, yakijibiwa kwa uwazi na upendo.",
    ),
    tone: 4,
  },
];
