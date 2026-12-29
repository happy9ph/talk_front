import { describe, expect, it } from "vitest";
import { cleanPhone, invalidFields, parseAmount } from "@/lib/utils/donation";

const ok = { amount: "100", method: "mobile_money" as const, name: "Mary Banda", email: "mary@example.com", phone: "097 123 4567" };

describe("formulaire de don", () => {
  it("lit les montants", () => {
    expect(parseAmount("1 000,50")).toBe(1000.5);
    for (const s of ["", "abc", "-5", "1e3", "10.001"]) expect(parseAmount(s), s).toBeNaN();
  });
  it("accepte une saisie correcte", () => {
    expect(invalidFields(ok)).toEqual([]);
    expect(cleanPhone(ok.phone)).toBe("0971234567");
  });
  it("demande le telephone pour le Mobile Money seulement", () => {
    expect(invalidFields({ ...ok, phone: "" })).toEqual(["phone"]);
    expect(invalidFields({ ...ok, phone: "", method: "card" })).toEqual([]);
  });
  it("signale chaque champ faux", () => {
    expect(invalidFields({ ...ok, amount: "4", name: "", email: "x", phone: "12" })).toEqual(["amount", "name", "email", "phone"]);
    expect(invalidFields({ ...ok, amount: "50001" })).toEqual(["amount"]);
  });
});
