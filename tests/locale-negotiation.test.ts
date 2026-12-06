import { describe, expect, it } from "vitest";
import { matchAcceptLanguage, negotiateLocale, parseAcceptLanguage } from "@/lib/locale-negotiation";

const LOCALES = ["fr", "en", "sw", "ny"] as const;
const opts = { supported: LOCALES, fallback: "fr" as const };
const neg = (acceptLanguage?: string | null, cookie?: string | null) => negotiateLocale({ acceptLanguage, cookie }, opts);

describe("Accept-Language : coefficients q", () => {
  it("respecte l'ordre des q, pas l'ordre d'ecriture", () => {
    expect(neg("fr;q=0.3, sw;q=0.9, en;q=0.5")).toBe("sw");
    expect(neg("en;q=0.2,fr;q=0.8")).toBe("fr");
    expect(neg("ny-MW, en;q=0.5")).toBe("ny");
  });
  it("q absent vaut 1 et l'ordre d'ecriture departage les egalites", () => {
    expect(neg("sw, en")).toBe("sw");
    expect(neg("en;q=0.8, sw;q=0.8")).toBe("en");
    expect(neg("en;q=0.9, fr")).toBe("fr");
  });
  it("utilise la sous-etiquette principale (sw-TZ -> sw, en-GB -> en)", () => {
    expect(neg("sw-TZ,sw;q=0.9")).toBe("sw");
    expect(neg("en-GB;q=0.9, de;q=1")).toBe("en");
  });
  it("q=0 exclut une langue", () => {
    expect(neg("en;q=0, sw;q=0.1")).toBe("sw");
    expect(neg("en;q=0")).toBe("fr");
  });
});

describe("Accept-Language : langues non prises en charge et valeurs invalides", () => {
  it("ignore les langues non prises en charge", () => {
    expect(neg("de, it;q=0.9, en;q=0.1")).toBe("en");
    expect(neg("de, it, es")).toBe("fr");
  });
  it("ne confond pas une langue avec un prefixe (swe n'est pas sw)", () => {
    expect(neg("swe, en;q=0.5")).toBe("en");
  });
  it("ignore les entrees invalides sans faire echouer l'en-tete", () => {
    expect(neg("en;q=abc, sw;q=0.4")).toBe("sw");
    expect(neg("en;q=1.5, sw;q=0.4")).toBe("sw");
    expect(neg("en;q=-1, sw;q=0.4")).toBe("sw");
    expect(neg("12$$, ;;, sw;q=0.4")).toBe("sw");
  });
  it("tombe sur la langue par defaut pour un en-tete vide, absent ou joker", () => {
    expect(neg("")).toBe("fr");
    expect(neg(null)).toBe("fr");
    expect(neg(undefined)).toBe("fr");
    expect(neg("*")).toBe("fr");
    expect(matchAcceptLanguage("*, en;q=0.5", LOCALES)).toBeNull();
  });
  it("analyse les parametres", () => {
    expect(parseAcceptLanguage("fr-CH, fr;q=0.9, en;q=0.8, *;q=0.5").map((p) => p.tag)).toEqual(["fr-ch", "fr", "en", "*"]);
  });
});

describe("cookie de langue", () => {
  it("est prioritaire sur Accept-Language", () => {
    expect(neg("en, fr;q=0.5", "sw")).toBe("sw");
  });
  it("est ignore s'il est invalide", () => {
    expect(neg("en", "de")).toBe("en");
    expect(neg("en", "")).toBe("en");
    expect(neg(null, "xx")).toBe("fr");
  });
});
