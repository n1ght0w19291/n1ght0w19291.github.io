/**
 * 文章中要「整組不斷行」的顏文字清單。
 *
 * plugins/rehype/kaomoji-nowrap.ts 會把文章內出現的這些字串包進
 * <span class="kaomoji">，讓它們空間不夠時整組換到下一行，而不是從中間斷開。
 *
 * 新增時直接加一行字串即可（不用加前後空白）；程式碼區塊內的文字不會被處理。
 */
export const KAOMOJI: readonly string[] = [
  '(╥﹏╥)',
  '(｡ŏ_ŏ)',
];
