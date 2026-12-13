// CSV quoting alone doesn't stop spreadsheet programs from evaluating formulas.
export function csvText(input: string) {
  const text = input.replace(/[\r\n\t]/g, " ").trim();
  const prefix = /^[=+@\-＝＋＠－]/u.test(text) ? "'" : "";
  return '"' + prefix + text.replaceAll('"', '""') + '"';
}
