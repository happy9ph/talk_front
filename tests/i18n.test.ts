import { describe, expect, it } from "vitest";
import en from "@/dictionaries/en.json";
import fr from "@/dictionaries/fr.json";
import sw from "@/dictionaries/sw.json";
import ny from "@/dictionaries/ny.json";

const flat = (o: object, p = ""): string[] =>
  Object.entries(o).flatMap(([k, v]) => (v && typeof v === "object" ? flat(v, `${p}${k}.`) : [`${p}${k}`]));
const get = (o: unknown, path: string) => path.split(".").reduce<unknown>((a, k) => (a as Record<string, unknown>)?.[k], o);

describe("dictionnaires", () => {
  it("partagent exactement les memes cles", () => {
    expect(flat(en).sort()).toEqual(flat(fr).sort());
    expect(flat(sw).sort()).toEqual(flat(fr).sort());
    expect(flat(ny).sort()).toEqual(flat(fr).sort());
  });
  it("n'ont aucune valeur vide et conservent les variables", () => {
    for (const key of flat(fr)) for (const d of [fr, en, sw, ny]) {
      const v = get(d, key) as string;
      expect(v.trim(), key).not.toBe("");
      const vars = (get(fr, key) as string).match(/\{\w+\}/g) ?? [];
      vars.forEach((x) => expect(v, `${key} ${x}`).toContain(x));
    }
  });
});
