// jsdom ne sait pas ouvrir une boîte de dialogue ni lire les préférences du système.
HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) { this.open = true }
HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) { this.open = false }
window.matchMedia ??= (media: string) => Object.assign(new EventTarget(), {
  media, matches: false, onchange: null, addListener() {}, removeListener() {},
}) as MediaQueryList
// Les Chrome récents renvoient une promesse : un effet Preact ne doit pas la retourner.
window.scrollTo = (() => Promise.resolve()) as unknown as typeof window.scrollTo
