/** The gap a letter of our typeface keeps on its left, in em, measured from the font. Letters under 0.03 are left out. */
const GAP: [letters: string, em: number][] = [
  ["BDEFHIKLMNPRUБВГЕИЙКМНПРЦШЩЮҚҢҺІ", 0.088],
  ["bhiklmnpruSвгийкмнпрцшщюқңһі", 0.068],
  ["CGOQZacdegoqszОСУФабеосфяәөЧЯҒӘӨ", 0.04],
];

/** Large type looks indented because of that gap. Pulled back by it, the letter itself stands on the margin. */
export function hang(text: string) {
  return { marginLeft: `${-(GAP.find(([letters]) => letters.includes(text.charAt(0)))?.[1] ?? 0)}em` };
}
