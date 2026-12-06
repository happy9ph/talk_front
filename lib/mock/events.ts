// DONNEES DE DEMONSTRATION. Evenements fictifs (cultes, prieres, conference, enregistrement en public) pour montrer
// la mise en page de l'agenda. Aucune date, adresse ni inscription reelle : tout est marque isDemo et badge « Démo ».
// A remplacer par les vrais rendez-vous de Viens et Viens Church (ou par l'API) : voir docs/API_CONTRACTS.md.
// Les dates sont calculees a partir d'aujourd'hui pour que la demonstration reste toujours « a venir ».
import { CHANNEL_URL, EVENT_UTC_OFFSET } from "@/lib/config";
import type { LocalizedChurchEvent, LocalizedText } from "@/lib/types/content";
import { ytThumb } from "@/lib/utils/youtube";

const t = (fr: string, en: string, sw: string, ny?: string): LocalizedText => ({ fr, en, sw, ...(ny ? { ny } : {}) });

const offsetMin = (() => {
  const m = /^([+-])(\d{2}):(\d{2})$/.exec(EVENT_UTC_OFFSET);
  return m ? (m[1] === "-" ? -1 : 1) * (Number(m[2]) * 60 + Number(m[3])) : 120;
})();
const pad = (n: number) => String(n).padStart(2, "0");
/** Date ISO (heure locale de l'eglise) : jour local d'aujourd'hui + `days`, a l'heure `time` (HH:MM). */
const localIso = (now: Date, days: number, time: string): string => {
  const local = new Date(now.getTime() + offsetMin * 60_000);
  local.setUTCDate(local.getUTCDate() + days);
  return `${local.getUTCFullYear()}-${pad(local.getUTCMonth() + 1)}-${pad(local.getUTCDate())}T${time}:00${EVENT_UTC_OFFSET}`;
};
const plusMinutes = (iso: string, min: number): string => {
  const d = new Date(new Date(iso).getTime() + min * 60_000 + offsetMin * 60_000);
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}T${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:00${EVENT_UTC_OFFSET}`;
};
/** Prochaine occurrence d'un rendez-vous hebdomadaire (0 = dimanche) qui n'est pas encore terminee. */
const nextWeekly = (now: Date, weekday: number, time: string, durationMin: number) => {
  const today = new Date(now.getTime() + offsetMin * 60_000).getUTCDay();
  for (let days = (weekday - today + 7) % 7; ; days += 7) {
    const startsAt = localIso(now, days, time), endsAt = plusMinutes(startsAt, durationMin);
    if (new Date(endsAt) > now) return { startsAt, endsAt };
  }
};
const single = (now: Date, days: number, time: string, durationMin: number) => {
  const startsAt = localIso(now, days, time);
  return { startsAt, endsAt: plusMinutes(startsAt, durationMin) };
};

const CHURCH = { name: "Viens et Viens Church", address: null, city: null };

export const mockEvents = (now = new Date()): LocalizedChurchEvent[] => [
  {
    id: "ev-conference", slug: "conference-do-what-you-say", kind: "conference", tone: 0, featured: true, isDemo: true,
    ...single(now, 40, "09:00", 2 * 24 * 60 + 9 * 60),
    venue: CHURCH, liveUrl: CHANNEL_URL,
    title: t("Conférence « Do what you say »", "“Do what you say” Conference", "Kongamano « Do what you say »", "Msonkhano wa “Do what you say”"),
    summary: t(
      "Trois jours d'enseignement, de louange et de témoignages pour accorder nos paroles et nos actes.",
      "Three days of teaching, worship and testimonies to bring our words and our actions together.",
      "Siku tatu za mafundisho, kuabudu na shuhuda ili maneno yetu yaendane na matendo yetu.",
    ),
    description: t(
      "Le grand rendez-vous de l'année autour du slogan de Talk The Talk. Au programme : enseignements bibliques, ateliers pour les familles et les jeunes, temps de louange et soirée de prière. Les sessions principales seront diffusées en direct sur la chaîne YouTube.",
      "The main gathering of the year around the Talk The Talk slogan. On the programme: Bible teaching, workshops for families and young people, worship and an evening of prayer. The main sessions will be streamed live on the YouTube channel.",
      "Mkusanyiko mkuu wa mwaka kuhusu kauli mbiu ya Talk The Talk. Ratiba: mafundisho ya Biblia, warsha za familia na vijana, kuabudu na usiku wa maombi. Vipindi vikuu vitarushwa mubashara kwenye chaneli ya YouTube.",
    ),
  },
  {
    id: "ev-sunday", slug: "culte-du-dimanche", kind: "worship", tone: 1, recurrence: "weekly", isDemo: true,
    ...nextWeekly(now, 0, "10:00", 150),
    venue: CHURCH, liveUrl: CHANNEL_URL,
    title: t("Culte du dimanche", "Sunday Service", "Ibada ya Jumapili", "Mapemphero a Lamlungu"),
    summary: t(
      "Louange, prédication et prière ensemble. Ouvert à tous, sur place et en direct.",
      "Worship, preaching and prayer together. Open to everyone, on site and live.",
      "Kuabudu, mahubiri na maombi pamoja. Wote mnakaribishwa, ana kwa ana na mubashara.",
    ),
    description: t(
      "Chaque dimanche, l'église se rassemble pour célébrer Dieu, écouter la Parole et prier les uns pour les autres. Un accueil est prévu pour les nouveaux venus et un programme adapté pour les enfants.",
      "Every Sunday the church gathers to celebrate God, hear the Word and pray for one another. Newcomers are welcomed and there is a programme for children.",
      "Kila Jumapili kanisa hukusanyika kumsherehekea Mungu, kusikia Neno na kuombeana. Wageni wanakaribishwa na kuna programu ya watoto.",
    ),
  },
  {
    id: "ev-prayer", slug: "soiree-de-priere", kind: "prayer", tone: 3, recurrence: "weekly", isDemo: true,
    ...nextWeekly(now, 3, "18:30", 90),
    venue: CHURCH,
    title: t("Soirée de prière", "Prayer Evening", "Jioni ya Maombi", "Madzulo a Pemphero"),
    summary: t(
      "Un temps calme au milieu de la semaine pour prier pour nos familles, notre ville et les nations.",
      "A quiet midweek time to pray for our families, our city and the nations.",
      "Wakati wa utulivu katikati ya wiki kuombea familia zetu, mji wetu na mataifa.",
    ),
    description: t(
      "Louange douce, lecture biblique et prière en petits groupes. Vous pouvez transmettre vos sujets de prière à l'équipe à votre arrivée.",
      "Gentle worship, Bible reading and prayer in small groups. You can share your prayer requests with the team when you arrive.",
      "Kuabudu kwa utulivu, kusoma Biblia na maombi katika vikundi vidogo. Unaweza kuwasilisha mahitaji yako ya maombi kwa timu unapofika.",
    ),
  },
  {
    id: "ev-live", slug: "talk-the-talk-en-public", kind: "live", tone: 2, isDemo: true,
    ...single(now, 9, "17:00", 120),
    venue: CHURCH, image: ytThumb("gtvLWngdXIg"),
    title: t("Talk The Talk en public", "Talk The Talk Live Recording", "Talk The Talk mbele ya hadhira", "Talk The Talk pamaso pa anthu"),
    summary: t(
      "Assistez à l'enregistrement d'un épisode de « Do It Anyway » et posez vos questions en direct.",
      "Join the recording of a “Do It Anyway” episode and ask your questions live.",
      "Hudhuria kurekodiwa kwa kipindi cha « Do It Anyway » na uulize maswali yako moja kwa moja.",
    ),
    description: t(
      "Une soirée conviviale avec l'équipe de Talk The Talk : enregistrement d'un épisode, échange avec le public et temps de prière à la fin. Places limitées.",
      "A friendly evening with the Talk The Talk team: an episode recording, a conversation with the audience and a time of prayer at the end. Limited seats.",
      "Jioni ya kirafiki na timu ya Talk The Talk: kurekodi kipindi, mazungumzo na hadhira na maombi mwishoni. Nafasi ni chache.",
    ),
  },
  {
    id: "ev-youth", slug: "nuit-de-louange-jeunesse", kind: "youth", tone: 5, isDemo: true,
    ...single(now, 33, "19:00", 180),
    venue: CHURCH,
    title: t("Nuit de louange jeunesse", "Youth Worship Night", "Usiku wa Kuabudu wa Vijana", "Usiku wa Kupembedza wa Achinyamata"),
    summary: t(
      "Musique, témoignages et un message pour les 15-30 ans. Venez avec vos amis.",
      "Music, testimonies and a message for 15 to 30 year olds. Bring your friends.",
      "Muziki, shuhuda na ujumbe kwa vijana wa miaka 15 hadi 30. Njoo na marafiki zako.",
    ),
    description: t(
      "Une soirée pensée par et pour les jeunes : groupe de louange, témoignages, message court et temps d'échange autour d'un verre.",
      "An evening designed by and for young people: worship band, testimonies, a short message and time to talk over a drink.",
      "Jioni iliyoandaliwa na vijana kwa ajili ya vijana: bendi ya kuabudu, shuhuda, ujumbe mfupi na wakati wa mazungumzo.",
    ),
  },
  {
    id: "ev-online-prayer", slug: "priere-en-ligne", kind: "prayer", tone: 4, isDemo: true,
    ...single(now, 5, "06:00", 45),
    liveUrl: CHANNEL_URL,
    title: t("Prière du matin en ligne", "Online Morning Prayer", "Maombi ya Asubuhi Mtandaoni", "Pemphero la M'mawa pa Intaneti"),
    summary: t(
      "45 minutes pour commencer la journée avec Dieu, depuis chez vous.",
      "45 minutes to start the day with God, from home.",
      "Dakika 45 za kuanza siku na Mungu, ukiwa nyumbani.",
    ),
    description: t(
      "Un temps de prière guidé, en direct sur la chaîne YouTube de Talk The Talk. Partagez vos sujets de prière dans le chat.",
      "A guided time of prayer, live on the Talk The Talk YouTube channel. Share your prayer requests in the chat.",
      "Maombi yanayoongozwa, mubashara kwenye chaneli ya YouTube ya Talk The Talk. Shiriki mahitaji yako ya maombi kwenye gumzo.",
    ),
  },
];
