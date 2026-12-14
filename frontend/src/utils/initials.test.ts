import { describe, expect, it } from "vitest";
import { initials } from "./initials.ts";

describe("initials", () => {
    it("takes the first letters of the first and last name", () => {
        expect(initials("Ada Lovelace")).toBe("AL");
        expect(initials("Anna Maria Schmidt")).toBe("AS");
    });

    it("takes one letter for a single name", () => {
        expect(initials("Felix")).toBe("F");
    });

    it("uppercases and ignores surrounding whitespace", () => {
        expect(initials("  ada   lovelace ")).toBe("AL");
    });

    it("keeps letters outside ASCII whole", () => {
        expect(initials("Özil Çelik")).toBe("ÖÇ");
    });

    it("falls back to the email when the name is empty", () => {
        expect(initials("", "ada@example.org")).toBe("A");
        expect(initials("   ", "ada@example.org")).toBe("A");
    });

    it("is empty when there is nothing to take from", () => {
        expect(initials("")).toBe("");
    });
});
