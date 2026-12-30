/**
 * Techniques du mode « Devine la technique » : une partie du travail debout, et les techniques au
 * sol de la classification du Kodokan, sauf do-jime et ashi-garami, interdites et peu connues.
 * - Familles : classification du Kodokan reprise par la FIJ
 *   https://www.britishjudo.org.uk/wp-content/uploads/2025/06/IJF-Kodokan-Classification-of-Judo.pdf
 * - Groupes du Gokyo (version de 1920) et traductions : https://www.judopourtous.com/Zip/DelpratSebastien/Gokyo.pdf
 * - Katame-no-kata : https://comite75judo.ffjudo.com/uploads/sites/comite75judo/userfiles/fichier/Documents/Katameno-kata.pdf
 * - Mots du travail au sol : https://judocanada.org/wp-content/uploads/2021/10/Lexicon-FR-November-2020.pdf
 * - Descriptions : rédigées pour ce quiz, chacune comparée au texte de la classification IJF/Kodokan
 *   https://www.britishjudo.org.uk/wp-content/uploads/2025/11/IJF-Kodokan-Classification-of-Judo.pdf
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
  gyaku: 'inversé', hara: 'ventre', kataha: 'un seul côté', katate: 'une main', kuzure: 'variante',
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
  /** Départ, geste, résultat. « Tu » est celui qui fait la technique. */
  steps: [string, string, string]
}

const t = (id: string, family: Family, gokyo: Technique['gokyo'], meaning: string, steps: Technique['steps']): Technique =>
  ({ id, family, gokyo, meaning, steps })
const kata = (technique: Technique): Technique => ({ ...technique, kata: true })

export const TECHNIQUES: Technique[] = [
  t('de-ashi-barai', 'ashi', 1, 'Balayage du pied avancé', [
    'Ton partenaire avance un pied et va poser son poids dessus.',
    'La plante de ton pied balaie ce pied, au niveau de la cheville, juste avant l’appui.',
    'Son pied file et il tombe sur le dos ou le côté.',
  ]),
  t('hiza-guruma', 'ashi', 1, 'Roue autour du genou', [
    'Face à face, tu le tires vers l’avant, en diagonale.',
    'La plante de ton pied se pose juste sur son genou, sans pousser.',
    'Tes bras le font tourner autour de ce genou, comme un volant.',
  ]),
  t('sasae-tsurikomi-ashi', 'ashi', 1, 'Blocage du pied en soulevant', [
    'Il avance et s’appuie sur sa jambe avant.',
    'La plante de ton pied bloque le devant de sa cheville, pendant que tes bras le soulèvent et le tirent.',
    'Son pied reste sur place et il tombe vers l’avant par-dessus.',
  ]),
  t('uki-goshi', 'koshi', 1, 'Hanche flottante', [
    'Ton bras entoure sa taille.',
    'Ton bassin s’engage peu, collé au sien, et tu ne le soulèves presque pas.',
    'C’est la rotation vive de ton buste qui le fait tomber autour de toi.',
  ]),
  t('o-soto-gari', 'ashi', 1, 'Grand fauchage extérieur', [
    'Tu avances à côté de lui et tu pousses son poids sur son talon.',
    'Ta jambe passe à l’extérieur de la sienne et la fauche par derrière, cuisse contre cuisse.',
    'Il tombe sur le dos, vers l’arrière.',
  ]),
  t('o-goshi', 'koshi', 1, 'Grande projection de hanche', [
    'Dos tourné, ton bras entoure sa taille.',
    'Tu plies les jambes et ton bassin passe en entier devant et sous le sien.',
    'Tu tends les jambes, il décolle et bascule par-dessus ton bassin.',
  ]),
  t('o-uchi-gari', 'ashi', 1, 'Grand fauchage intérieur', [
    'Face à face, tu le pousses vers l’arrière.',
    'Ta jambe passe entre les siennes et fauche sa jambe opposée avec un large arc de cercle.',
    'Il tombe sur le dos, vers l’arrière.',
  ]),
  t('seoi-nage', 'te', 1, 'Projection en chargeant sur le dos', [
    'Tes deux mains gardent leur prise : l’une à la manche, l’autre au revers.',
    'Tu te retournes et tu descends sous lui, ton coude replié sous son aisselle.',
    'Chargé sur toi, il passe par-dessus ton épaule.',
  ]),

  t('ko-soto-gari', 'ashi', 2, 'Petit fauchage extérieur', [
    'Tu es un peu sur le côté et son poids est sur le talon.',
    'La plante de ton pied fauche ce talon par derrière et par l’extérieur, au ras du tapis.',
    'Son pied part vers l’avant et il tombe en arrière.',
  ]),
  t('ko-uchi-gari', 'ashi', 2, 'Petit fauchage intérieur', [
    'Face à face, il a les pieds écartés.',
    'La plante de ton pied passe entre ses pieds et fauche un talon par l’intérieur, au ras du tapis.',
    'Son pied glisse vers l’avant et il tombe en arrière.',
  ]),
  t('koshi-guruma', 'koshi', 2, 'Roue autour de la hanche', [
    'Ton bras entoure sa nuque.',
    'Dos tourné, ton bassin traverse largement devant lui et dépasse de l’autre côté.',
    'Il roule par-dessus tes reins en faisant un grand tour.',
  ]),
  t('tsurikomi-goshi', 'koshi', 2, 'Projection de hanche en tirant et soulevant', [
    'Tu gardes la manche et le revers, et tu le tires vers le haut.',
    'Dos tourné, tu descends très bas, puis tu remontes le bassin contre le haut de ses cuisses.',
    'Il bascule vers l’avant par-dessus tes reins.',
  ]),
  t('okuri-ashi-barai', 'ashi', 2, 'Balayage des deux pieds', [
    'Vous vous déplacez tous les deux de côté, au même rythme.',
    'Quand ses pieds se rejoignent, la plante de ton pied balaie les deux ensemble.',
    'Ses deux jambes partent en l’air et il tombe sur le côté ou le dos.',
  ]),
  t('tai-otoshi', 'te', 2, 'Renversement du corps', [
    'Dos tourné, tu gardes un espace entre ton bassin et lui.',
    'Ta jambe se tend en travers devant ses pieds, comme une barrière posée au sol.',
    'Tes bras le tirent vers l’avant et vers le bas : il passe par-dessus ta jambe.',
  ]),
  t('harai-goshi', 'koshi', 2, 'Balayage par la hanche', [
    'Dos tourné, tu le colles contre ton bassin, sur une jambe.',
    'L’arrière de ta cuisse, jambe tendue, balaie le devant de la sienne par l’extérieur.',
    'Il s’envole vers l’avant par-dessus ton bassin.',
  ]),
  t('uchi-mata', 'ashi', 2, 'Fauchage par l’intérieur de la cuisse', [
    'Dos tourné, tu prends appui sur une seule jambe.',
    'Ton autre jambe monte entre les siennes et soulève l’intérieur de sa cuisse.',
    'Penché vers l’avant, il bascule par-dessus ta jambe levée.',
  ]),

  t('ko-soto-gake', 'ashi', 3, 'Petit accrochage extérieur', [
    'Tu l’appuies sur ses talons, en restant collé à lui.',
    'Ton pied crochète sa cheville par derrière et reste accroché, sans faucher.',
    'Tu pousses avec tout ton corps et il tombe en arrière.',
  ]),
  t('tsuri-goshi', 'koshi', 3, 'Hanche soulevée', [
    'Ta main attrape sa ceinture dans son dos, par-dessus ou par-dessous son bras.',
    'Tu le hisses par la ceinture sur ton bassin.',
    'Il bascule vers l’avant par-dessus tes reins.',
  ]),
  t('yoko-otoshi', 'yoko-sutemi', 3, 'Renversement latéral', [
    'Tu déplaces son poids sur le côté.',
    'Tu glisses une jambe à l’extérieur de son pied et tu te laisses tomber sur le flanc.',
    'Il tombe de côté, dans la même direction que toi.',
  ]),
  t('ashi-guruma', 'ashi', 3, 'Roue autour de la jambe', [
    'Dos tourné, tu le tires vers l’avant, ton bassin loin du sien.',
    'Le bas de ta jambe tendue barre son genou, sans balayer.',
    'Il fait un grand tour autour de ta jambe.',
  ]),
  t('hane-goshi', 'koshi', 3, 'Hanche sautée', [
    'Dos tourné, tu le colles contre ton côté.',
    'Ta jambe repliée se plaque contre la sienne et bondit vers le haut avec ton bassin, comme un ressort.',
    'Il est propulsé en l’air et passe par-dessus ton bassin.',
  ]),
  t('harai-tsurikomi-ashi', 'ashi', 3, 'Balayage du pied en soulevant', [
    'Il recule une jambe et tu le hisses vers l’avant.',
    'La plante de ton pied balaie le devant de sa cheville, alors que son pied se déleste.',
    'Sa jambe part en arrière et il tombe vers l’avant.',
  ]),
  t('tomoe-nage', 'ma-sutemi', 3, 'Projection en cercle', [
    'Tu le tires vers l’avant et tu te laisses tomber sur le dos, sous lui.',
    'Ton pied se pose sur le bas de son ventre et tu tends la jambe.',
    'Il passe par-dessus ta tête et retombe derrière toi.',
  ]),
  t('kata-guruma', 'te', 3, 'Roue autour des épaules', [
    'Tu le tires vers l’avant et tu te baisses sous lui.',
    'Tu le charges en travers de ta nuque, un bras autour de sa jambe.',
    'Il bascule de l’autre côté de ta tête.',
  ]),

  t('sumi-gaeshi', 'ma-sutemi', 4, 'Renversement dans l’angle', [
    'Il est penché vers l’avant et tu te laisses tomber sur le dos.',
    'Le dessus de ton pied s’accroche derrière son genou ou sous sa cuisse, puis remonte.',
    'Il roule par-dessus toi et retombe derrière.',
  ]),
  t('tani-otoshi', 'yoko-sutemi', 4, 'Chute dans la vallée', [
    'Tu es sur son côté et tu le déséquilibres vers l’arrière.',
    'Tu allonges une jambe derrière ses deux pieds et tu te laisses tomber sur le flanc.',
    'Il tombe en arrière, par-dessus ta jambe.',
  ]),
  t('hane-makikomi', 'yoko-sutemi', 4, 'Saut enroulé', [
    'Ta jambe repliée le fait bondir contre ton bassin.',
    'Tu lâches le revers et tu enveloppes son bras en continuant de tourner.',
    'Tu te jettes au sol vers l’avant et il tombe avec toi.',
  ]),
  t('sukui-nage', 'te', 4, 'Projection en cuillère', [
    'Tu te places sur son côté, une jambe derrière lui.',
    'Tes bras entourent ses cuisses et le ramassent comme une pelle.',
    'Tu le soulèves et il tombe en arrière.',
  ]),
  t('utsuri-goshi', 'koshi', 4, 'Hanche déplacée', [
    'Il t’attaque avec une projection de hanche et tu le bloques.',
    'Tu le ceintures, tu le soulèves, et tu fais passer ton bassin de l’autre côté pendant qu’il est en l’air.',
    'Il retombe sur ton bassin, qui le projette vers l’avant.',
  ]),
  t('o-guruma', 'ashi', 4, 'Grande roue', [
    'Dos tourné, tu le tires vers l’avant, ton bassin loin du sien.',
    'Ta jambe tendue barre le haut de ses cuisses ou le bas de son ventre.',
    'Il fait un très grand tour par-dessus ta jambe, qui remonte.',
  ]),
  t('soto-makikomi', 'yoko-sutemi', 4, 'Enroulement extérieur', [
    'Dos tourné, tu lâches le revers.',
    'Ton bras passe par-dessus le sien et le coince sous ton aisselle.',
    'Tu roules vers l’avant jusqu’au sol et il s’enroule autour de toi.',
  ]),
  t('uki-otoshi', 'te', 4, 'Renversement flottant', [
    'Il avance vers toi et tu recules dans son mouvement.',
    'Seuls tes bras agissent : ils le tirent vers l’avant, puis fortement vers le bas.',
    'Il fait un tour dans les airs, sans avoir touché ta jambe ni ton bassin.',
  ]),

  t('o-soto-guruma', 'ashi', 5, 'Grande roue extérieure', [
    'Tu avances à côté de lui et tu le déséquilibres vers l’arrière.',
    'Ta jambe tendue passe derrière ses deux jambes à la fois, à hauteur du genou.',
    'Il tombe en arrière en tournant par-dessus ta cuisse.',
  ]),
  t('uki-waza', 'yoko-sutemi', 5, 'Technique flottante', [
    'Tu le tires vers l’avant, en diagonale.',
    'Ta jambe allongée barre l’extérieur de son pied et tu te laisses tomber sur le flanc.',
    'Il roule par-dessus toi, en diagonale vers l’avant.',
  ]),
  t('yoko-wakare', 'yoko-sutemi', 5, 'Séparation latérale', [
    'Tu le tires vers l’avant et tu te couches en travers devant lui.',
    'Tes deux jambes sont allongées et barrent ses pieds.',
    'Il passe par-dessus ton corps couché.',
  ]),
  t('yoko-guruma', 'yoko-sutemi', 5, 'Roue latérale', [
    'Il t’attaque penché en avant et tu entoures sa taille.',
    'Tu glisses une jambe profondément entre les siennes et tu te jettes sur le flanc.',
    'Il tourne vers l’avant, par-dessus toi.',
  ]),
  t('ushiro-goshi', 'koshi', 5, 'Projection de hanche par l’arrière', [
    'Il t’attaque en te tournant le dos.',
    'Tu entoures sa taille par derrière et tu le soulèves d’un coup de bassin.',
    'Tu t’écartes et il retombe sur le dos, devant toi.',
  ]),
  t('ura-nage', 'ma-sutemi', 5, 'Projection sur l’arrière', [
    'Tu es sur son côté et tes deux bras serrent sa taille.',
    'Tu le soulèves contre toi et tu te laisses tomber en arrière.',
    'Il passe par-dessus ton épaule et tombe sur le dos.',
  ]),
  t('sumi-otoshi', 'te', 5, 'Chute dans l’angle', [
    'Tu avances près de l’extérieur de son pied.',
    'Seuls tes bras et ton déplacement agissent : ils le poussent vers son coin arrière.',
    'Il tombe en arrière en diagonale, sans avoir touché ta jambe ni ton bassin.',
  ]),
  t('yoko-gake', 'yoko-sutemi', 5, 'Accrochage latéral', [
    'Tu portes son poids sur un seul pied, vers l’avant et le côté.',
    'La plante de ton pied pousse cette cheville et tu te laisses tomber sur le flanc.',
    'Son pied glisse et vous tombez tous les deux du même côté.',
  ]),

  t('ippon-seoi-nage', 'te', undefined, 'Projection sur le dos en saisissant un bras', [
    'Tu gardes la manche et tu lâches le revers.',
    'Tu te retournes sous lui et ton bras libre coince le haut de son bras dans le pli de ton coude.',
    'Chargé sur toi, il passe par-dessus ton épaule.',
  ]),
  t('sode-tsurikomi-goshi', 'koshi', undefined, 'Hanche tirée et soulevée par la manche', [
    'Tu tiens le bas de sa veste, au poignet.',
    'Tu lèves ce bras très haut et tu te retournes dessous, le bassin contre lui.',
    'Son bras en l’air, il bascule par-dessus tes reins.',
  ]),
  t('yama-arashi', 'te', undefined, 'Tempête sur la montagne', [
    'Ta main du revers est du même côté que ta main de la manche.',
    'Dos tourné, l’arrière de ta jambe balaie les siennes vers le haut.',
    'Tes bras l’enroulent et il s’envole vers l’avant.',
  ]),
  t('morote-gari', 'te', undefined, 'Fauchage à deux mains', [
    'Tu te baisses devant lui, l’épaule contre son ventre.',
    'Tu attrapes ses deux jambes par derrière, au-dessus des genoux, et tu les tires vers toi.',
    'Il tombe droit en arrière.',
  ]),

  t('kesa-gatame', 'osaekomi', undefined, 'Contrôle en écharpe', [
    'Assis contre son flanc, tu regardes vers sa tête.',
    'Un bras entoure son cou, l’autre serre son bras contre toi.',
    'Tes jambes écartées te calent et il reste sur le dos.',
  ]),
  kata(t('kuzure-kesa-gatame', 'osaekomi', undefined, 'Variante du contrôle en écharpe', [
    'Assis contre son flanc, tu regardes vers sa tête.',
    'Ton bras passe sous son aisselle au lieu d’entourer son cou, l’autre garde son bras.',
    'Il reste sur le dos, bloqué par ton buste.',
  ])),
  t('ushiro-kesa-gatame', 'osaekomi', undefined, 'Contrôle en écharpe vers l’arrière', [
    'Assis près de son épaule, tu regardes vers ses pieds.',
    'Tu gardes un de ses bras serré contre toi et ton dos est du côté de sa tête.',
    'Il reste sur le dos, sous le poids de ton buste.',
  ]),
  kata(t('kata-gatame', 'osaekomi', undefined, 'Contrôle par l’épaule', [
    'Tu es sur son côté, à genoux, ta tête collée contre lui.',
    'Tes bras enferment ensemble son cou et un de ses bras, et tes mains se rejoignent.',
    'Il reste sur le dos, son propre bras contre sa joue.',
  ])),
  kata(t('kami-shiho-gatame', 'osaekomi', undefined, 'Contrôle par le haut en quatre points', [
    'Tu es derrière sa tête, ton buste à plat sur le sien.',
    'Tes deux bras passent sous ses épaules et tes mains tiennent sa ceinture.',
    'Il reste sur le dos, bloqué par le haut du corps.',
  ])),
  kata(t('kuzure-kami-shiho-gatame', 'osaekomi', undefined, 'Variante du contrôle par le haut en quatre points', [
    'Tu es derrière sa tête, un peu décalé sur le côté.',
    'Une main tient l’arrière de son col, l’autre tient sa ceinture : ta prise n’est pas la même des deux côtés.',
    'Il reste sur le dos, sous le poids de ton buste.',
  ])),
  kata(t('yoko-shiho-gatame', 'osaekomi', undefined, 'Contrôle latéral par quatre points', [
    'Tu es à plat ventre en travers de lui : vos corps forment une croix.',
    'Un bras passe sous sa nuque, l’autre entre ses jambes.',
    'Il reste sur le dos, bloqué par ton buste.',
  ])),
  t('tate-shiho-gatame', 'osaekomi', undefined, 'Contrôle à califourchon par quatre points', [
    'Tu es à cheval sur lui, face à lui.',
    'Tes jambes serrent son corps et tu te penches pour coller ton buste au sien.',
    'Il reste sur le dos, allongé dans le même sens que toi.',
  ]),
  t('uki-gatame', 'osaekomi', undefined, 'Contrôle flottant', [
    'Il serre ses bras pour se défendre contre ta clé de bras.',
    'Tu te redresses, assis contre lui, et tu gardes son bras, une jambe repliée ou passée sur son cou.',
    'Il reste sur le dos, alors que tu n’es pas couché sur lui.',
  ]),
  t('ura-gatame', 'osaekomi', undefined, 'Contrôle par l’arrière', [
    'Tu es sur le dos, le regard vers le plafond, posé sur lui.',
    'Un bras entoure son cou, l’autre entoure une ou deux de ses jambes.',
    'C’est ton dos qui pèse et l’empêche de se relever.',
  ]),

  t('nami-juji-jime', 'shime', undefined, 'Étranglement en croix, mains habituelles', [
    'Tu es face à lui, les poignets croisés devant son cou.',
    'Tes deux mains tiennent son col, pouces à l’intérieur, paumes vers le bas.',
    'Tu tires et tes avant-bras serrent les deux côtés de son cou.',
  ]),
  kata(t('gyaku-juji-jime', 'shime', undefined, 'Étranglement en croix, mains inversées', [
    'Tu es face à lui, les poignets croisés devant son cou.',
    'Tes deux mains tiennent son col, doigts à l’intérieur, paumes vers le haut.',
    'Tu tires et tes avant-bras serrent les deux côtés de son cou.',
  ])),
  kata(t('kata-juji-jime', 'shime', undefined, 'Étranglement en demi-croix', [
    'Tu es face à lui, les poignets croisés devant son cou.',
    'Tes mains sont différentes : l’une a les doigts à l’intérieur du col, l’autre le pouce.',
    'Tu tires et tes avant-bras serrent les deux côtés de son cou.',
  ])),
  kata(t('hadaka-jime', 'shime', undefined, 'Étranglement à mains nues', [
    'Tu es dans son dos.',
    'Ton avant-bras passe devant son cou et tes mains se rejoignent, sans tenir sa veste.',
    'Tu serres avec tes seuls bras.',
  ])),
  kata(t('okuri-eri-jime', 'shime', undefined, 'Étranglement par le col glissé', [
    'Tu es dans son dos, un bras passé sous son aisselle.',
    'Une main fait glisser un revers autour de son cou, l’autre tient le revers opposé.',
    'Tu tires des deux mains et le revers serre son cou.',
  ])),
  kata(t('kataha-jime', 'shime', undefined, 'Étranglement en contrôlant un côté', [
    'Tu es dans son dos et une main tient son revers.',
    'Ton autre bras passe sous le sien, le soulève, et ta main se glisse derrière sa nuque.',
    'Un de ses bras est bloqué en l’air et le revers serre son cou.',
  ])),
  t('katate-jime', 'shime', undefined, 'Étranglement à une main', [
    'Tu es sur son côté et tu le contrôles au sol.',
    'Une seule main tient son col, le pouce à l’intérieur.',
    'L’avant-bras de cette main appuie sur sa gorge.',
  ]),
  t('ryote-jime', 'shime', undefined, 'Étranglement à deux mains', [
    'Tu es face à lui, sans croiser les bras.',
    'Chaque main tient un côté de son col, pouce à l’intérieur.',
    'Tes poings tournent et serrent les deux côtés de son cou.',
  ]),
  t('sode-guruma-jime', 'shime', undefined, 'Étranglement en roue par la manche', [
    'Tu es face à lui, un avant-bras derrière sa nuque.',
    'La main de ce bras attrape ta propre veste, au poignet de l’autre bras.',
    'Ton autre avant-bras passe devant sa gorge et les deux tournent autour de son cou.',
  ]),
  t('tsukkomi-jime', 'shime', undefined, 'Étranglement en poussant', [
    'Tu es face à lui et tu tiens ses deux revers.',
    'Une main garde un revers tendu.',
    'L’autre pousse le revers opposé contre le côté de son cou, comme un coup de poing lent.',
  ]),
  t('sankaku-jime', 'shime', undefined, 'Étranglement en triangle', [
    'Souvent, tu es sur le dos et il est entre tes jambes.',
    'Tes jambes enferment sa tête et un seul de ses bras, un pied coincé derrière ton autre genou.',
    'Tes cuisses serrent son cou.',
  ]),

  kata(t('ude-garami', 'kansetsu', undefined, 'Enroulement du bras', [
    'Il est sur le dos et son coude est plié.',
    'Une main tient son poignet, ton autre bras passe sous le sien et attrape ton propre poignet.',
    'Tu fais tourner son bras plié pour contrôler le coude.',
  ])),
  kata(t('juji-gatame', 'kansetsu', undefined, 'Contrôle en croix', [
    'Tu es allongé, perpendiculaire à lui, les jambes par-dessus son buste.',
    'Son bras tendu est serré entre tes cuisses et tu tiens son poignet.',
    'Tu lèves le bassin sous son coude.',
  ])),
  kata(t('ude-gatame', 'kansetsu', undefined, 'Contrôle du bras tendu', [
    'Son bras est tendu vers toi, son poignet coincé entre ton épaule et ton cou.',
    'Tes deux mains se posent ensemble sur son coude.',
    'Tu ramènes son coude vers toi.',
  ])),
  kata(t('hiza-gatame', 'kansetsu', undefined, 'Contrôle du bras par le genou', [
    'Tu contrôles son bras tendu, serré contre toi.',
    'Ton genou se pose sur son coude.',
    'C’est ce genou qui appuie, pas tes mains.',
  ])),
  t('waki-gatame', 'kansetsu', undefined, 'Contrôle du bras par l’aisselle', [
    'Tu es sur son côté et tes deux mains tiennent son poignet.',
    'Son bras tendu est coincé sous ton aisselle.',
    'Ton flanc appuie sur son coude, vers le bas.',
  ]),
  t('hara-gatame', 'kansetsu', undefined, 'Contrôle du bras par le ventre', [
    'Tu es sur son côté et tu tiens son poignet.',
    'Son coude tendu est plaqué contre ton ventre.',
    'Tu avances le ventre pour appuyer sur le coude.',
  ]),
  t('ashi-gatame', 'kansetsu', undefined, 'Contrôle du bras par la jambe', [
    'Il est à plat ventre et tu es sur son côté.',
    'Ta jambe crochète son avant-bras.',
    'Ta jambe tend son bras et contrôle son coude.',
  ]),
  t('te-gatame', 'kansetsu', undefined, 'Contrôle du bras par les mains', [
    'Tu es sur son côté et tu tiens son poignet.',
    'Ton autre main passe sous son aisselle et attrape son col.',
    'Tes seuls bras tendent son coude, sans aide des jambes ni du ventre.',
  ]),
  t('sankaku-gatame', 'kansetsu', undefined, 'Contrôle du bras en triangle', [
    'Tes jambes enferment sa tête et un seul de ses bras, un pied coincé derrière ton genou.',
    'Tes mains tiennent ce bras et le tendent.',
    'Tu fais levier sur son coude, au lieu de serrer son cou.',
  ]),
]

/** Techniques peu enseignées avant la ceinture marron : jamais technique du jour, proposées à part.
 *  Repères : https://www.club-judo.fr/ckfinder/userfiles/files/judo_progression_francaise_par_ceintures.pdf
 *  et les programmes de https://www.ffjudo.com */
const RARE = [
  'tsuri-goshi', 'yoko-otoshi', 'hane-makikomi', 'sukui-nage', 'utsuri-goshi',
  'o-soto-guruma', 'yoko-wakare', 'yoko-guruma', 'ura-nage', 'sumi-otoshi',
  'yoko-gake', 'yama-arashi', 'morote-gari', 'sode-guruma-jime', 'tsukkomi-jime',
  'te-gatame',
]
export const isRare = ({ id }: Technique) => RARE.includes(id)

export const techniqueName = (id: string) => id.charAt(0).toUpperCase() + id.slice(1)
export const wordsOf = (id: string) => id.split('-')

export const isGround = ({ family }: Technique) => FAMILIES[family].group === 'sol'

/** Sens d'un mot du nom. Kata veut dire épaule, sauf dans kata-juji-jime où il veut dire « un seul ». */
export const wordMeaning = ({ id }: Technique, word: string) =>
  id === 'kata-juji-jime' && word === 'kata' ? 'un seul, demi' : WORDS[word]!
