/**
 * The letters shown in a user's avatar
 *
 * @param name the user's display name
 * @param email used when the name is blank
 * @returns the first letters of the first and last word of the name, uppercased; the email's first letter if the name is blank
 */
export function initials(name: string, email: string = ""): string {
    const words = name.trim().split(/\s+/).filter(Boolean);
    const first = (word: string | undefined) => (word ? Array.from(word)[0] : "");

    const letters =
        words.length > 1 ? first(words[0]) + first(words[words.length - 1]) : first(words[0] ?? email.trim());
    return letters.toUpperCase();
}
