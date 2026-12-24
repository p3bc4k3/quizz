/**
 * Techniques du mode « Devine la technique » : une partie du travail debout, et les 32 techniques
 * au sol de la classification du Kodokan.
 * - Familles : classification du Kodokan reprise par la FIJ
 *   https://www.britishjudo.org.uk/wp-content/uploads/2025/06/IJF-Kodokan-Classification-of-Judo.pdf
 * - Groupes du Gokyo (version de 1920) et traductions : https://www.judopourtous.com/Zip/DelpratSebastien/Gokyo.pdf
 * - Katame-no-kata : https://comite75judo.ffjudo.com/uploads/sites/comite75judo/userfiles/fichier/Documents/Katameno-kata.pdf
 * - Mots du travail au sol : https://judocanada.org/wp-content/uploads/2021/10/Lexicon-FR-November-2020.pdf
 * - Descriptions : rédigées pour ce quiz, à faire relire par un enseignant.
 */
export type Family = 'te' | 'koshi' | 'ashi' | 'ma-sutemi' | 'yoko-sutemi' | 'osaekomi' | 'shime' | 'kansetsu'

export const FAMILIES: Record<Family, { label: string; meaning: string; group: 'debout' | 'sacrifice' | 'sol' }> = {
  te: { label: 'Te-waza', meaning: 'technique de bras', group: 'debout' },
  koshi: { label: 'Koshi-waza', meaning: 'technique de hanche', group: 'debout' },
  ashi: { label: 'Ashi-waza', meaning: 'technique de jambe', group: 'debout' },
  'ma-sutemi': { label: 'Ma-sutemi', meaning: 'sacrifice sur le dos', group: 'sacrifice' },
  'yoko-sutemi': { label: 'Yoko-sutemi', meaning: 'sacrifice sur le côté', group: 'sacrifice' },
  osaekomi: { label: 'Osaekomi', meaning: 'immobilisation', group: 'sol' },
  shime: { label: 'Shime-waza', meaning: 'étranglement', group: 'sol' },
  kansetsu: { label: 'Kansetsu', meaning: 'clé de bras', group: 'sol' },
}

/** Sens des mots japonais qui composent les noms. */
export const WORDS: Record<string, string> = {
  arashi: 'tempête', ashi: 'pied, jambe', barai: 'balayer', de: 'avancé', eri: 'col', gaeshi: 'renverser',
  gake: 'accrocher', garami: 'enrouler', gari: 'faucher', gatame: 'contrôler', goshi: 'hanche', guruma: 'roue',
  hadaka: 'nu', hane: 'rebondir', harai: 'balayer', hiza: 'genou', ippon: 'un seul', jime: 'étrangler',
  juji: 'croix', kami: 'haut', kata: 'épaule', kesa: 'écharpe', ko: 'petit', koshi: 'hanche',
  makikomi: 'enrouler', mata: 'cuisse', morote: 'deux mains', nage: 'projeter', o: 'grand', okuri: 'envoyer',
  otoshi: 'faire tomber', sankaku: 'triangle', sasae: 'bloquer', seoi: 'sur le dos', shiho: 'quatre côtés',
  sode: 'manche', soto: 'extérieur', sukui: 'cuillère', sumi: 'angle', tai: 'corps', tani: 'vallée',
  tate: 'en long', tomoe: 'cercle', tsuri: 'soulever', tsurikomi: 'tirer et lever', uchi: 'intérieur', ude: 'bras',
  uki: 'flottant', ura: 'arrière', ushiro: 'par l’arrière', utsuri: 'déplacer', wakare: 'séparer', waza: 'technique',
  yama: 'montagne', yoko: 'côté',
  do: 'tronc', gyaku: 'inversé', hara: 'ventre', kataha: 'un seul côté', katate: 'une main', kuzure: 'variante',
  nami: 'usuel', ryote: 'deux mains', te: 'main', tsukkomi: 'pousser', waki: 'aisselle',
}

export interface Technique {
  /** Nom en minuscules, mots séparés par des tirets. */
  id: string
  family: Family
  /** Groupe du Gokyo, de 1 à 5. Absent si la technique n'en fait pas partie. */
  gokyo?: 1 | 2 | 3 | 4 | 5
  /** Technique au sol présentée dans le katame-no-kata. */
  kata?: boolean
  meaning: string
  description: string
}

const t = (id: string, family: Family, gokyo: Technique['gokyo'], meaning: string, description: string): Technique =>
  ({ id, family, gokyo, meaning, description })
const kata = (technique: Technique): Technique => ({ ...technique, kata: true })

export const TECHNIQUES: Technique[] = [
  t('de-ashi-barai', 'ashi', 1, 'Balayage du pied avancé', 'Ton partenaire avance et va poser son poids sur un pied : juste avant, tu chasses ce pied avec la plante du tien.'),
  t('hiza-guruma', 'ashi', 1, 'Roue autour du genou', 'Tu poses la plante de ton pied au milieu de sa jambe avant et, avec tes bras, tu le fais tourner autour de ce point.'),
  t('sasae-tsurikomi-ashi', 'ashi', 1, 'Blocage du pied en soulevant', 'Ta plante de pied arrête le bas de sa jambe, juste au-dessus de la cheville, pendant que tes bras le tirent vers le haut et vers l’avant.'),
  t('uki-goshi', 'koshi', 1, 'Hanche flottante', 'Ton bras entoure sa taille, ton bassin se colle au sien et tu tournes vivement, sans le charger ni plier beaucoup les jambes.'),
  t('o-soto-gari', 'ashi', 1, 'Grand fauchage extérieur', 'Tu avances à côté de lui, tu le déséquilibres vers l’arrière et ta jambe emporte sa jambe d’appui par derrière, cuisse contre cuisse.'),
  t('o-goshi', 'koshi', 1, 'Grande projection de hanche', 'Ton bras entoure sa taille, ton bassin passe largement devant et sous le sien, puis tu tends les jambes pour le soulever et le basculer.'),
  t('o-uchi-gari', 'ashi', 1, 'Grand fauchage intérieur', 'Face à lui, tu passes une jambe entre les siennes et tu emportes sa jambe en traçant un arc de cercle, pour le faire tomber en arrière.'),
  t('seoi-nage', 'te', 1, 'Projection en chargeant sur le dos', 'Tu te retournes en gardant tes deux mains sur son judogi, tu passes sous lui, puis tu le fais basculer par-dessus ton épaule.'),

  t('ko-soto-gari', 'ashi', 2, 'Petit fauchage extérieur', 'Placé sur le côté, tu emportes son talon par derrière avec la plante de ton pied, dans la direction de ses orteils.'),
  t('ko-uchi-gari', 'ashi', 2, 'Petit fauchage intérieur', 'Ton pied se glisse entre les siens, la plante attrape son talon et l’emporte dans la direction de ses orteils.'),
  t('koshi-guruma', 'koshi', 2, 'Roue autour de la hanche', 'Ton bras entoure sa nuque, ton bassin traverse largement devant lui et il tourne par-dessus.'),
  t('tsurikomi-goshi', 'koshi', 2, 'Projection de hanche en tirant et soulevant', 'Ta main au revers le grandit sur la pointe des pieds, tu descends très bas devant lui et il bascule par-dessus tes reins.'),
  t('okuri-ashi-barai', 'ashi', 2, 'Balayage des deux pieds', 'Vous vous déplacez de côté : quand ses pieds se rapprochent, ta plante de pied chasse l’un vers l’autre et les emporte ensemble.'),
  t('tai-otoshi', 'te', 2, 'Renversement du corps', 'Dos tourné, tu tends une jambe en travers devant lui sans le toucher avec le bassin, et tes bras le font basculer par-dessus.'),
  t('harai-goshi', 'koshi', 2, 'Balayage par la hanche', 'Buste collé au sien et bassin engagé, ta jambe tendue chasse les siennes vers l’arrière en frottant l’extérieur de sa cuisse.'),
  t('uchi-mata', 'ashi', 2, 'Fauchage par l’intérieur de la cuisse', 'Dos tourné, tu lances une jambe entre les siennes et tu la fais monter très haut derrière toi pour le renverser vers l’avant.'),

  t('ko-soto-gake', 'ashi', 3, 'Petit accrochage extérieur', 'Ta jambe crochète son talon par derrière et reste en place : c’est le poids de ton corps qui le renverse en arrière.'),
  t('tsuri-goshi', 'koshi', 3, 'Hanche soulevée', 'Tu attrapes sa ceinture dans le dos et tu t’en sers pour le hisser et le faire basculer sur ton bassin.'),
  t('yoko-otoshi', 'yoko-sutemi', 3, 'Renversement latéral', 'Tu te laisses tomber sur le flanc, une jambe allongée au sol contre l’extérieur de son pied, et ton poids l’entraîne dans la même direction.'),
  t('ashi-guruma', 'ashi', 3, 'Roue autour de la jambe', 'Dos tourné, tu places ta jambe tendue en travers, à la hauteur de son genou, et tu le fais tourner par-dessus sans contact du bassin.'),
  t('hane-goshi', 'koshi', 3, 'Hanche sautée', 'Buste contre buste, ta jambe pliée se plaque contre la sienne et le fait bondir vers le haut, puis par-dessus ton bassin.'),
  t('harai-tsurikomi-ashi', 'ashi', 3, 'Balayage du pied en soulevant', 'Au moment où il recule une jambe, ta plante de pied en chasse le bas pendant que tes bras le hissent vers l’avant.'),
  t('tomoe-nage', 'ma-sutemi', 3, 'Projection en cercle', 'Tu te laisses tomber sur le dos, un pied posé sur son ventre, et tu le fais passer par-dessus ta tête.'),
  t('kata-guruma', 'te', 3, 'Roue autour des épaules', 'Tu te baisses, tu le charges en travers derrière ta nuque, puis tu le fais basculer de l’autre côté.'),

  t('sumi-gaeshi', 'ma-sutemi', 4, 'Renversement dans l’angle', 'Tu te laisses tomber sur le dos, le dessus de ton pied accroché sous l’intérieur de sa cuisse, et tu le lances par-dessus toi.'),
  t('tani-otoshi', 'yoko-sutemi', 4, 'Chute dans la vallée', 'Tu glisses une jambe allongée derrière ses deux pieds et tu te laisses tomber pour l’entraîner en arrière.'),
  t('hane-makikomi', 'yoko-sutemi', 4, 'Saut enroulé', 'Ta jambe pliée le fait bondir, puis tu lâches le revers, tu serres son bras contre toi et tu roules au sol avec lui.'),
  t('sukui-nage', 'te', 4, 'Projection en cuillère', 'Une jambe placée derrière lui, tu le ramasses avec tes bras au niveau des cuisses et tu le renverses en arrière.'),
  t('utsuri-goshi', 'koshi', 4, 'Hanche déplacée', 'Il t’attaque : tu le soulèves contre toi, tu changes ton bassin de côté pendant qu’il est en l’air et il retombe devant toi.'),
  t('o-guruma', 'ashi', 4, 'Grande roue', 'Dos tourné, tu places ta jambe tendue en travers, en haut de ses cuisses, et tu le fais tourner largement par-dessus.'),
  t('soto-makikomi', 'yoko-sutemi', 4, 'Enroulement extérieur', 'Tu lâches le revers, ton bras passe par-dessus le sien et le serre sous ton aisselle, puis tu roules au sol en l’entraînant.'),
  t('uki-otoshi', 'te', 4, 'Renversement flottant', 'Aucun contact de jambe ni de bassin : tu recules dans son mouvement et la traction de tes bras suffit à le faire basculer vers l’avant.'),

  t('o-soto-guruma', 'ashi', 5, 'Grande roue extérieure', 'Tu avances à côté de lui et ta jambe passe derrière ses deux jambes à la fois, pour le renverser en arrière par-dessus.'),
  t('uki-waza', 'yoko-sutemi', 5, 'Technique flottante', 'Tu te laisses tomber sur le flanc, une jambe allongée pour barrer l’extérieur de son pied, et ta traction le fait rouler en diagonale vers l’avant.'),
  t('yoko-wakare', 'yoko-sutemi', 5, 'Séparation latérale', 'Tu te couches sur le flanc devant lui, les deux jambes allongées en travers de ses pieds, et il roule par-dessus ton corps.'),
  t('yoko-guruma', 'yoko-sutemi', 5, 'Roue latérale', 'Souvent en réponse à son attaque : tu l’enlaces, tu glisses une jambe entre les siennes et tu te jettes sur le flanc pour le faire tourner par-dessus toi.'),
  t('ushiro-goshi', 'koshi', 5, 'Projection de hanche par l’arrière', 'Il t’attaque en te tournant le dos : tu l’enlaces, tu le soulèves d’une poussée du bassin, puis tu te retires pour qu’il tombe devant toi.'),
  t('ura-nage', 'ma-sutemi', 5, 'Projection sur l’arrière', 'Tu serres son buste dans tes bras, tu le soulèves et tu te laisses tomber sur le dos pour le lancer par-dessus ton épaule.'),
  t('sumi-otoshi', 'te', 5, 'Chute dans l’angle', 'Aucun contact de jambe ni de bassin : tu avances et tes bras le font tomber en diagonale arrière, sur un seul talon.'),
  t('yoko-gake', 'yoko-sutemi', 5, 'Accrochage latéral', 'Ta plante de pied pousse sa cheville par l’extérieur pendant que tu te laisses tomber sur le flanc : ses appuis glissent.'),

  t('ippon-seoi-nage', 'te', undefined, 'Projection sur le dos en saisissant un bras', 'Tu lâches le revers, tu coinces le haut de son bras dans le creux de ton coude, tu te retournes et tu le fais basculer par-dessus ton épaule.'),
  t('sode-tsurikomi-goshi', 'koshi', undefined, 'Hanche tirée et soulevée par la manche', 'Tu lèves très haut le bras que tu tiens au poignet du judogi, tu te retournes en dessous et il bascule sur ton bassin.'),
  t('yama-arashi', 'te', undefined, 'Tempête sur la montagne', 'Tu tiens la manche et le revers du même côté, tu te retournes, et ta jambe chasse les siennes pendant que tes bras l’enroulent vers l’avant.'),
  t('morote-gari', 'te', undefined, 'Fauchage à deux mains', 'Tu te baisses, tu attrapes ses deux jambes par derrière et tu pousses avec l’épaule pour le faire tomber en arrière.'),

  t('kesa-gatame', 'osaekomi', undefined, 'Contrôle en écharpe', 'Assis contre son flanc, un bras autour de son cou et l’autre qui garde son bras serré contre toi, tu le maintiens sur le dos.'),
  kata(t('kuzure-kesa-gatame', 'osaekomi', undefined, 'Variante du contrôle en écharpe', 'Assis contre son flanc, tu gardes un de ses bras serré contre toi, mais ton autre bras passe sous son aisselle au lieu d’entourer son cou.')),
  t('ushiro-kesa-gatame', 'osaekomi', undefined, 'Contrôle en écharpe vers l’arrière', 'Assis contre son épaule, tu regardes vers ses jambes : tu gardes un de ses bras serré contre toi et ton buste pèse sur le sien.'),
  kata(t('kata-gatame', 'osaekomi', undefined, 'Contrôle par l’épaule', 'Tu enfermes ensemble son cou et l’un de ses bras entre ton bras et ta tête, et tu le maintiens sur le dos.')),
  kata(t('kami-shiho-gatame', 'osaekomi', undefined, 'Contrôle par le haut en quatre points', 'Placé derrière sa tête, ton buste sur le sien, tes mains tiennent sa ceinture de chaque côté et tu le maintiens sur le dos.')),
  kata(t('kuzure-kami-shiho-gatame', 'osaekomi', undefined, 'Variante du contrôle par le haut en quatre points', 'Placé derrière sa tête, un peu de biais, tu passes un bras sous l’un des siens pour attraper son col et ton buste le maintient sur le dos.')),
  kata(t('yoko-shiho-gatame', 'osaekomi', undefined, 'Contrôle latéral par quatre points', 'À plat ventre en travers de son buste, un bras près de sa tête et l’autre entre ses jambes, tu le maintiens sur le dos.')),
  t('tate-shiho-gatame', 'osaekomi', undefined, 'Contrôle à califourchon par quatre points', 'À cheval sur lui, tes jambes serrent les siennes et ton buste colle au sien pour le maintenir sur le dos.'),
  t('uki-gatame', 'osaekomi', undefined, 'Contrôle flottant', 'Il se défend contre ta clé de bras : tu gardes son bras contre toi, tu ramènes une jambe par-dessus son buste et tu le maintiens sur le dos, le buste redressé.'),
  t('ura-gatame', 'osaekomi', undefined, 'Contrôle par l’arrière', 'Tu es toi aussi sur le dos, appuyé sur lui : un bras tient sa tête, l’autre une de ses jambes, et ses épaules restent au tapis.'),

  t('nami-juji-jime', 'shime', undefined, 'Étranglement en croix, mains habituelles', 'Face à lui, tes avant-bras se croisent devant son cou et tes deux mains tiennent son col, paumes vers le bas.'),
  kata(t('gyaku-juji-jime', 'shime', undefined, 'Étranglement en croix, mains inversées', 'Face à lui, tes avant-bras se croisent devant son cou et tes deux mains tiennent son col, paumes vers le haut.')),
  kata(t('kata-juji-jime', 'shime', undefined, 'Étranglement en demi-croix', 'Face à lui, tes avant-bras se croisent devant son cou : une main tient son col paume vers le haut, l’autre paume vers le bas.')),
  kata(t('hadaka-jime', 'shime', undefined, 'Étranglement à mains nues', 'Placé dans son dos, tu passes ton avant-bras devant son cou et tu serres avec tes seuls bras, sans utiliser le judogi.')),
  kata(t('okuri-eri-jime', 'shime', undefined, 'Étranglement par le col glissé', 'Placé dans son dos, une main tire un revers autour de son cou, l’autre passe sous son bras et tire le revers opposé vers le bas.')),
  kata(t('kataha-jime', 'shime', undefined, 'Étranglement en contrôlant un côté', 'Placé dans son dos, une main tient son revers et ton autre bras soulève le sien, puis se glisse derrière sa nuque.')),
  t('katate-jime', 'shime', undefined, 'Étranglement à une main', 'Une seule de tes mains tient son col et serre, l’autre sert seulement à le contrôler.'),
  t('ryote-jime', 'shime', undefined, 'Étranglement à deux mains', 'Face à lui, tes deux mains tiennent chacune un côté de son col et tournent vers son cou, sans croiser les bras.'),
  t('sode-guruma-jime', 'shime', undefined, 'Étranglement en roue par la manche', 'Un bras derrière sa nuque, tu attrapes ta propre manche et ton autre avant-bras passe devant son cou.'),
  t('tsukkomi-jime', 'shime', undefined, 'Étranglement en poussant', 'Face à lui, une main tend un de ses revers et l’autre pousse le revers opposé en travers de son cou.'),
  t('sankaku-jime', 'shime', undefined, 'Étranglement en triangle', 'Tes jambes se referment autour de sa tête et d’un seul de ses bras, un pied coincé derrière ton autre genou.'),
  t('do-jime', 'shime', undefined, 'Serrement du tronc', 'Tes jambes se referment autour de son buste et serrent. Cette technique existe dans la classification, mais elle est interdite : on la connaît, on ne la fait pas.'),

  kata(t('ude-garami', 'kansetsu', undefined, 'Enroulement du bras', 'Son coude est plié : une main tient son poignet, l’autre passe dessous et attrape ton propre poignet pour faire levier.')),
  kata(t('juji-gatame', 'kansetsu', undefined, 'Contrôle en croix', 'Allongé perpendiculairement à lui, tu gardes son bras tendu entre tes cuisses et tu lèves le bassin sous son coude.')),
  kata(t('ude-gatame', 'kansetsu', undefined, 'Contrôle du bras tendu', 'Son bras est tendu contre ton épaule et tes deux mains appuient ensemble sur son coude.')),
  kata(t('hiza-gatame', 'kansetsu', undefined, 'Contrôle du bras par le genou', 'Tu gardes son bras tendu serré contre toi et c’est ta jambe pliée, posée sur son coude, qui fait levier.')),
  t('waki-gatame', 'kansetsu', undefined, 'Contrôle du bras par l’aisselle', 'Tu tiens son poignet et son bras tendu passe sous ton bras : c’est ton flanc qui appuie sur son coude.'),
  t('hara-gatame', 'kansetsu', undefined, 'Contrôle du bras par le ventre', 'Tu tiens son poignet et tu plaques son bras tendu contre toi : c’est ton abdomen qui appuie sur son coude.'),
  t('ashi-gatame', 'kansetsu', undefined, 'Contrôle du bras par la jambe', 'Allongé sur le côté près de lui, tu passes toute ta jambe par-dessus son bras tendu pour faire levier sur son coude.'),
  t('te-gatame', 'kansetsu', undefined, 'Contrôle du bras par les mains', 'Tu contrôles son poignet et tu fais levier sur son coude avec tes seules mains, sans l’aide des jambes ni du buste.'),
  t('sankaku-gatame', 'kansetsu', undefined, 'Contrôle du bras en triangle', 'Tes jambes se referment autour de sa tête et de l’un de ses bras, puis tu tends ce bras pour faire levier sur son coude.'),
  kata(t('ashi-garami', 'kansetsu', undefined, 'Enroulement de la jambe', 'Ta jambe s’enroule autour de la sienne et agit sur son genou. Cette technique du kata est interdite en combat : on la connaît, on ne la fait pas.')),
]

export const techniqueName = (id: string) => id.charAt(0).toUpperCase() + id.slice(1)
export const wordsOf = (id: string) => id.split('-')

export const isGround = ({ family }: Technique) => FAMILIES[family].group === 'sol'

/** Sens d'un mot du nom. Kata veut dire épaule, sauf dans kata-juji-jime où il veut dire « un seul ». */
export const wordMeaning = ({ id }: Technique, word: string) =>
  id === 'kata-juji-jime' && word === 'kata' ? 'un seul, demi' : WORDS[word]!
