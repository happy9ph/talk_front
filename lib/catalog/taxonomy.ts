// Catalogue editorial du site : themes et emissions officielles. Le backend ne les gere pas.
import type { LocalizedText } from "@/lib/types/content";

const t = (fr: string, en: string, sw: string, ny?: string): LocalizedText => ({ fr, en, sw, ...(ny ? { ny } : {}) });

export const CATEGORIES: { slug: string; name: LocalizedText }[] = [
  { slug: "faith", name: t("Foi", "Faith", "Imani", "Chikhulupiriro") },
  { slug: "prayer", name: t("Prière", "Prayer", "Maombi", "Pemphero") },
  { slug: "hope", name: t("Espérance", "Hope", "Tumaini", "Chiyembekezo") },
  { slug: "family", name: t("Famille", "Family", "Familia", "Banja") },
  { slug: "worship", name: t("Adoration", "Worship", "Kuabudu", "Kupembedza") },
  { slug: "discipleship", name: t("Vie de disciple", "Discipleship", "Ufuasi", "Kukhala wophunzira") },
  { slug: "grace", name: t("Grâce", "Grace", "Neema", "Chisomo") },
  { slug: "youth", name: t("Jeunesse", "Youth", "Vijana", "Achinyamata") },
];

// Emissions officielles (noms fournis par Talk The Talk). Accroches et descriptions redigees pour le site, a valider par l'equipe.
// playlistId / videos : donnees OFFICIELLES (chaine YouTube « Talk the talk Podcast VVCL », @TalkthetalkPodcastVVCL),
// fournies par Talk The Talk le 5 decembre 2026 et verifiees via oEmbed.
// Dates et durees : API YouTube. Ces videos servent aussi de repli si l'API du site ne repond pas.
export const SHOWS: {
  slug: string; title: string; tagline: LocalizedText; description: LocalizedText; tone: number; category: string; schedule?: LocalizedText;
  playlistId?: string; videos: { youtubeId: string; title: string; publishedAt: string; durationSeconds: number }[];
}[] = [
  {
    slug: "come-close-to-god", title: "Come Close to God", tone: 1, category: "prayer",
    playlistId: "PLPL-7jXiqStw", videos: [{ youtubeId: "KMVwUG03p7w", title: "Come Close to God with Sister Abigael", publishedAt: "2025-10-13", durationSeconds: 1088 }],
    tagline: t("Prière, adoration et intimité avec Dieu", "Prayer, worship and intimacy with God", "Maombi, kuabudu na ukaribu na Mungu", "Pemphero, kupembedza ndi kuyandikira Mulungu"),
    description: t(
      "Une émission pour apprendre à s'approcher de Dieu au quotidien, par la prière, l'adoration et la méditation de la Parole.",
      "A show about drawing near to God every day through prayer, worship and meditating on the Word.",
      "Kipindi cha kujifunza kumkaribia Mungu kila siku kupitia maombi, kuabudu na kutafakari Neno.",
      "Pulogalamu yophunzira kuyandikira Mulungu tsiku ndi tsiku kudzera m'pemphero, kupembedza ndi kusinkhasinkha Mawu.",
    ),
  },
  {
    slug: "do-it-anyway", title: "Do It Anyway", tone: 3, category: "hope",
    playlistId: "PLO53BrQR1Tlg", videos: [{ youtubeId: "gtvLWngdXIg", title: "Do It Anyway: The Renewal of Intelligence with Bro Rodrigue", publishedAt: "2026-03-02", durationSeconds: 1756 }],
    tagline: t("Persévérer et avancer dans la foi", "Persevering and moving forward in faith", "Kuvumilia na kusonga mbele katika imani", "Kupirira ndi kupita patsogolo m'chikhulupiriro"),
    description: t(
      "Des messages et des témoignages pour continuer à faire le bien et à croire, même quand c'est difficile.",
      "Messages and testimonies about choosing to do good and keep believing, even when it is hard.",
      "Jumbe na shuhuda za kuendelea kutenda mema na kuamini, hata pale inapokuwa vigumu.",
      "Mauthenga ndi maumboni opitiriza kuchita zabwino ndi kukhulupirira, ngakhale zitakhala zovuta.",
    ),
  },
  {
    slug: "bridging-the-gap", title: "Bridging the Gap", tone: 2, category: "family",
    playlistId: "PLOAzAeTcvJkY", videos: [{ youtubeId: "xGKadgEURZo", title: "Bridging the Gap with Papa Francis", publishedAt: "2025-12-01", durationSeconds: 1584 }],
    tagline: t("Relier les générations et les cultures", "Connecting generations and cultures", "Kuunganisha vizazi na tamaduni", "Kulumikiza mibadwo ndi zikhalidwe"),
    description: t(
      "Une émission qui crée des ponts entre générations, familles et cultures autour de la foi.",
      "A show that builds bridges between generations, families and cultures around faith.",
      "Kipindi kinachojenga madaraja kati ya vizazi, familia na tamaduni kupitia imani.",
      "Pulogalamu yomwe imamanga milatho pakati pa mibadwo, mabanja ndi zikhalidwe kudzera m'chikhulupiriro.",
    ),
  },
];
