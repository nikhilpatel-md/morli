/** v7.5: warm lines Morli says when a grown-up opens the weekly recap. Tap to hear; never autoplayed. */
export const RECAP_LINES = {
  learning: {
    gu: "મોરલી ખૂબ ખુશ છે! તમે સરસ ગુજરાતી શીખ્યા!",
    latin: "morli khoob khush chhe! tame saras gujaraati shikhyaa!",
    en: "Morli is very happy! You learned Gujarati so well!",
  },
  practice: {
    gu: "ચાલો, સાથે ફરી એક વાર સાંભળીએ!",
    latin: "chaalo, saathe fari ek vaar saambhaliye!",
    en: "Come on, let's listen together once more!",
  },
  starting: {
    gu: "દરેક નાનું પગલું સુંદર છે! ચાલો, સાથે શીખીએ!",
    latin: "darek naanu paglu sundar chhe! chaalo, saathe shikhiye!",
    en: "Every little step is wonderful! Let's learn together!",
  },
} as const;

export function recapSpokenLines(): string[] {
  return Object.values(RECAP_LINES).map((l) => l.gu);
}
