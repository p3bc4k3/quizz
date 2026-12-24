import { Category } from '../types/quiz'
import type { RevisionCard } from '../types/quiz'

export const REVISION_CARDS: RevisionCard[] = [
  {
    id: 'rc-histoire',
    title: 'Histoire rapide du judo',
    category: Category.HISTOIRE,
    slides: [
      {
        title: 'Né à Tokyo en 1882',
        text: ['Le judo a été créé en 1882 par Jigorō Kanō (1860-1938) à Tokyo, à partir du jiu-jitsu traditionnel japonais, notamment des écoles Tenshin Shin’yō-ryū et Kitō-ryū.'],
      },
      {
        title: 'Le Kōdōkan', sub: 'Le « temple de la voie »', art: 'dojo',
        text: ['Kanō a fondé le Kōdōkan et a sélectionné les meilleures techniques en supprimant les plus dangereuses, pour créer un art martial sûr et éducatif.'],
      },
      {
        title: 'La voie de la souplesse', sub: 'Le sens du mot « judo »', art: 'pinceau',
        words: [['Ju', 'Souplesse, adaptabilité', '柔'], ['Do', 'Voie, chemin de vie', '道']],
      },
      {
        title: 'La légende de la branche souple', art: 'neige',
        text: [
          'En 1733, Akiyama Yoshitoki observe qu’après une tempête de neige, les branches rigides cassent sous le poids de la neige, tandis que les branches souples plient et se libèrent.',
          'Cette image illustre le principe fondamental du judo : céder pour mieux vaincre.',
        ],
      },
      {
        title: 'Les deux maximes de Kanō', sub: '1920', art: 'rouleau',
        words: [['Seiryoku zenyo', 'Utilisation optimale de l’énergie', '精力善用'], ['Jita kyoei', 'Entraide et prospérité mutuelle', '自他共栄']],
      },
      {
        title: 'Du dojo au monde entier', sub: 'Grandes dates', art: 'pagode',
        dates: [
          ['1882', 'Fondation du judo par Jigorō Kanō'],
          ['1951', 'Création de la Fédération Internationale de Judo (FIJ)'],
          ['1956', 'Premier Championnat du Monde à Tokyo'],
        ],
      },
      {
        title: 'Le judo aux Jeux', sub: 'Grandes dates', art: 'medaille',
        dates: [
          ['1964', 'Le judo devient sport olympique à Tokyo ; le Hollandais Anton Geesink remporte la catégorie « toutes catégories », premier non-Japonais champion olympique de judo'],
          ['1992', 'Le judo féminin entre aux Jeux Olympiques à Barcelone'],
        ],
      },
      { title: 'Le judo aujourd’hui', art: 'globe', numbers: [['~30 millions', 'de pratiquants'], ['Plus de 200', 'pays']] },
    ],
  },
  {
    id: 'rc-histoire-france',
    title: 'Le judo en France',
    category: Category.HISTOIRE_FRANCE,
    cover: 'france',
    slides: [
      {
        title: 'L’arrivée en France', art: 'france',
        text: ['Le judo s’implante en France dès le début du XXe siècle, mais c’est surtout à partir des années 1930 qu’il prend son essor.'],
      },
      {
        title: 'Les pionniers', sub: 'Dates clés', art: 'judogi',
        dates: [
          ['1935', 'Arrivée à Paris de Mikinosuke Kawaishi, fondateur de la « méthode française »'],
          ['1936', 'Fondation du Jūjutsu Club de France (Frédéric Joliot-Curie en est le secrétaire général)'],
          ['1939', 'Maurice Cottereau, première ceinture noire française'],
        ],
      },
      {
        title: 'La fédération', sub: 'Dates clés', art: 'torii',
        dates: [
          ['1943', 'Premier Championnat de France (vainqueur : Jean de Herdt)'],
          ['1946', 'Création de la Fédération Française de Judo et Jūjutsu'],
        ],
      },
      {
        title: 'Les premiers titres', sub: 'Dates clés', art: 'coupe',
        dates: [
          ['1951', 'Premier Championnat d’Europe : la France remporte tous les titres'],
          ['1956', 'Fin de la « Guerre des méthodes » par un protocole d’accord'],
        ],
      },
      {
        title: 'L’apport de Kawaishi', art: 'ceintures',
        text: ['Kawaishi popularise en Europe le système de ceintures de couleur pour matérialiser la progression des élèves : une innovation adoptée dans le monde entier.'],
      },
      {
        title: 'Les premiers champions', sub: 'Champions emblématiques', art: 'medaille',
        dates: [
          ['1975', 'Jean-Luc Rougé, 1er champion du monde français'],
          ['1980', 'Thierry Rey et Angelo Parisi, champions olympiques (Moscou)'],
          ['1992', 'Cécile Nowak et Catherine Fleury, premières championnes olympiques françaises'],
        ],
      },
      {
        title: 'Les géants', sub: 'Champions emblématiques', art: 'podium',
        dates: [
          ['1996-2000', 'David Douillet, double champion olympique'],
          ['2012-2024', 'Teddy Riner, 10 fois champion du monde et 3 fois champion olympique'],
        ],
      },
      {
        title: 'La France aujourd’hui', art: 'france',
        numbers: [['~530 000', 'licenciés FFJDA (environ 1 % de la population)']],
        points: ['L’une des fédérations sportives les plus importantes de France', 'La France est une nation de référence mondiale en judo'],
      },
    ],
  },
  {
    id: 'rc-code-moral',
    title: 'Code moral du judo',
    category: Category.CODE_MORAL,
    slides: [
      { title: 'Huit valeurs à vivre', text: ['Le code moral du judo comprend 8 valeurs fondamentales. Fais glisser pour les découvrir.'] },
      { title: 'Politesse', sub: 'Rei', kanji: '礼', art: 'salut', text: ['Respecter les formes, saluer, avoir de bonnes manières'] },
      { title: 'Courage', sub: 'Yuki', kanji: '勇気', art: 'flamme', text: ['Oser, persévérer, affronter ses difficultés'] },
      { title: 'Sincérité', sub: 'Makoto', kanji: '誠', art: 'coeur', text: ['Être honnête, franc, sans tromperie'] },
      { title: 'Honneur', sub: 'Meiyo', kanji: '名誉', art: 'casque', text: ['Agir avec intégrité, tenir ses engagements'] },
      { title: 'Modestie', sub: 'Kenjo', kanji: '謙譲', art: 'daruma', text: ['Garder les pieds sur terre, accepter succès et échecs'] },
      { title: 'Respect', sub: 'Sonkei', kanji: '尊敬', art: 'torii', text: ['Reconnaître la valeur des personnes et des traditions'] },
      { title: 'Contrôle de soi', sub: 'Jiko seigyo', kanji: '自己制御', art: 'galets', text: ['Maîtriser ses émotions et réactions'] },
      { title: 'Amitié', sub: 'Yūjō', kanji: '友情', art: 'cerisier', text: ['Créer des liens durables avec ses partenaires'] },
      {
        title: 'Une école de vie', art: 'fuji',
        text: ['Ces valeurs ne s’appliquent pas seulement au tatami, mais dans toute la vie quotidienne.', 'Le judo est avant tout une école de vie !'],
      },
    ],
  },
  {
    id: 'rc-regles-dojo',
    title: 'Règles du dojo',
    category: Category.REGLES_DOJO,
    slides: [
      { title: 'Bienvenue au dojo', art: 'dojo', text: ['Le dojo est un lieu de respect et d’apprentissage. Voici les règles essentielles.'] },
      {
        title: 'Le salut', sub: 'Rei', kanji: '礼', art: 'salut',
        points: ['Saluer en entrant ET en sortant du tatami', 'Saluer son professeur (Sensei) et ses partenaires', 'Le salut se fait debout ou en seiza (à genoux)'],
      },
      {
        title: 'La tenue', sub: 'Judogi', kanji: '柔道着', art: 'judogi',
        points: ['Porter un judogi propre et en bon état', 'Garder la ceinture correctement nouée', 'Ongles courts, bijoux enlevés, cheveux attachés'],
      },
      {
        title: 'Sur le tatami', art: 'zori',
        points: ['Pas de chaussures sur le tatami', 'Pas de nourriture ni boisson (sauf eau)', 'Respecter les instructions du Sensei', 'Pas de comportement violent ou irrespectueux'],
      },
      { title: 'L’hygiène', art: 'savon', points: ['Corps propre avant chaque entraînement', 'Judogi lavé régulièrement', 'Pieds propres sur le tatami'] },
      {
        title: 'Le vocabulaire essentiel', art: 'tatamis',
        words: [['Sensei', 'Professeur', '先生'], ['Senpai', 'Élève plus gradé', '先輩'], ['Tatami', 'Zone de pratique', '畳'], ['Dojo', 'Salle d’entraînement', '道場']],
      },
    ],
  },
  {
    id: 'rc-ceintures',
    title: 'Ceintures et grades',
    category: Category.GRADES_CEINTURES,
    slides: [
      {
        title: 'Deux niveaux de grades', text: ['Le système de grades du judo comprend deux niveaux.'],
        belts: [{ left: 'green', label: 'Les Kyu', sub: 'Ceintures de couleur' }, { left: 'black', label: 'Les Dan', sub: 'Ceintures noires' }],
      },
      {
        title: 'Les Kyu', sub: 'Ceintures de couleur',
        belts: [
          { left: 'white', label: 'Blanche', sub: '6e Kyu (débutant)' }, { left: 'yellow', label: 'Jaune', sub: '5e Kyu' },
          { left: 'orange', label: 'Orange', sub: '4e Kyu' }, { left: 'green', label: 'Verte', sub: '3e Kyu' },
          { left: 'blue', label: 'Bleue', sub: '2e Kyu' }, { left: 'brown', label: 'Marron', sub: '1er Kyu' },
        ],
      },
      {
        title: 'Les ceintures bicolores', art: 'ceintures',
        text: [
          'Pour les jeunes, des ceintures bicolores (mi-blanc/mi-couleur suivante) marquent une étape intermédiaire entre chaque grade.',
          'Ce système progressif a été introduit par Mikinosuke Kawaishi en France dès 1935 pour motiver les élèves.',
        ],
      },
      {
        title: 'Les Dan', sub: 'Ceintures noires',
        belts: [
          { left: 'black', label: 'Noire', sub: '1er au 5e Dan' },
          { left: 'red', right: 'white', label: 'Rouge et blanche (damier)', sub: '6e au 8e Dan' },
          { left: 'red', label: 'Rouge', sub: '9e et 10e Dan' },
        ],
        text: ['Le 10e Dan est exceptionnel, accordé à très peu de judokas dans l’histoire.'],
      },
      {
        title: 'Le passage de grade', sub: 'Ce qui est évalué', art: 'rouleau',
        points: ['La technique (chutes, projections, travail au sol)', 'Le combat (randori)', 'Le comportement général (code moral)'],
      },
      {
        title: 'L’âge de la ceinture noire', art: 'judogi', numbers: [['16 ans', 'l’âge minimum pour le 1er Dan en France']],
        text: ['Les passages de grades Kyu sont organisés par les clubs et comités départementaux.'],
      },
    ],
  },
  {
    id: 'rc-japonais',
    title: 'Mots japonais essentiels',
    category: Category.VOCABULAIRE_JAPONAIS,
    slides: [
      {
        title: 'L’arbitre dirige', sub: 'Les mots de l’arbitre', art: 'drapeaux',
        words: [['Hajime', 'Commencez !', '始め'], ['Matte', 'Arrêtez !', '待て'], ['Soremade', 'C’est terminé (fin de combat)', 'それまで']],
      },
      {
        title: 'L’arbitre juge', sub: 'Les mots de l’arbitre', art: 'ippon',
        words: [
          ['Ippon', 'Point entier, victoire immédiate', '一本'], ['Waza-ari', 'Demi-point (2 Waza-ari = Ippon)', '技有'],
          ['Yuko', 'Petit avantage, sous le Waza-ari', '有効'],
        ],
      },
      {
        title: 'L’arbitre sanctionne', sub: 'Les mots de l’arbitre', art: 'carton',
        words: [['Shido', 'Avertissement', '指導'], ['Hansoku-make', 'Disqualification', '反則負け']],
      },
      { title: 'Les rôles', words: [['Tori', 'Celui qui exécute la technique', '取'], ['Uke', 'Celui qui reçoit la technique', '受']] },
      {
        title: 'Les familles de techniques', art: 'judogi',
        words: [
          ['Nage-waza', 'Techniques de projection (debout)', '投技'], ['Ne-waza', 'Techniques au sol', '寝技'],
          ['Osae-komi-waza', 'Immobilisations', '抑込技'], ['Shime-waza', 'Étranglements', '絞技'], ['Kansetsu-waza', 'Clés articulaires', '関節技'],
        ],
      },
      {
        title: 'Le lieu et les personnes', art: 'dojo',
        words: [
          ['Dojo', 'Salle d’entraînement', '道場'], ['Tatami', 'Tapis de combat', '畳'], ['Judogi', 'Tenue de judo', '柔道着'],
          ['Sensei', 'Professeur', '先生'], ['Senpai', 'Élève plus expérimenté', '先輩'],
        ],
      },
      {
        title: 'La pratique', art: 'tatamis',
        words: [
          ['Randori', 'Combat libre d’entraînement', '乱取'], ['Shiai', 'Combat en compétition', '試合'], ['Kata', 'Formes codifiées de techniques', '形'],
          ['Uchi-komi', 'Répétition de la technique sans chute complète', '打込'], ['Nage-komi', 'Répétition avec chute complète', '投込'], ['Rei', 'Salut / Politesse', '礼'],
        ],
      },
      {
        title: 'Les principes fondateurs', art: 'rouleau',
        words: [['Seiryoku zenyo', 'Utilisation optimale de l’énergie', '精力善用'], ['Jita kyoei', 'Entraide et prospérité mutuelle', '自他共栄']],
      },
    ],
  },
  {
    id: 'rc-arbitrage',
    title: 'Arbitrage de base',
    category: Category.ARBITRAGE_VIE,
    slides: [
      {
        title: 'L’arbitre et son rôle',
        points: [
          'Un arbitre central dirige le combat sur le tatami', 'Il est assisté de juges de coin (officiels de table)',
          'Il donne les scores, annonce les pénalités et gère le temps',
        ],
      },
      {
        title: 'Ippon', sub: 'Victoire immédiate', kanji: '一本', art: 'ippon',
        points: [
          'Projection sur le dos avec amplitude, vitesse et contrôle total', 'Immobilisation tenue 20 secondes (Osaekomi)',
          'Abandon de l’adversaire (Maitta : frapper 2 fois le tatami ou se rendre)', 'Hansoku-make adverse',
        ],
      },
      {
        title: 'Waza-ari', sub: 'Demi-point', kanji: '技有', art: 'waza-ari',
        points: ['Projection satisfaisant partiellement les critères de l’Ippon', 'Immobilisation tenue 10 à 19 secondes', '2 Waza-ari = Ippon (victoire immédiate)'],
      },
      {
        title: 'Yuko', sub: 'Petit avantage', kanji: '有効', art: 'yuko',
        points: ['Projection qui fait tomber sur le côté, sur le haut du dos ou sur les deux fesses', 'Immobilisation tenue 5 à 9 secondes', 'Les Yuko se comptent, mais ne deviennent jamais un Waza-ari'],
        text: ['Supprimé en 2017, il est revenu en 2025.'],
      },
      {
        title: 'Combien de secondes ?', sub: 'L’immobilisation (Osaekomi)', art: 'osaekomi',
        numbers: [['5 s', 'Yuko'], ['10 s', 'Waza-ari'], ['20 s', 'Ippon']],
        text: ['Si tu as déjà un Waza-ari, 10 secondes suffisent pour gagner : 2 Waza-ari = Ippon.'],
      },
      {
        title: 'Golden Score', sub: 'À égalité en fin de temps', art: 'chrono-or',
        points: ['Prolongation sans limite de temps : le premier score gagne, même un Yuko', 'Une immobilisation de 5 secondes suffit donc pour gagner', 'Un Shido ne fait pas gagner l’adversaire, sauf le 3ᵉ (Hansoku-make)'],
      },
      {
        title: 'Shido', sub: 'Avertissement mineur', kanji: '指導', art: 'shido', forbidden: true,
        points: [
          'Passivité, absence d’attaque', 'Sortie délibérée de l’aire de combat', 'Prises irrégulières (saisir par en dessous la ceinture, etc.)',
          'Attaques avec la tête en avant', 'Simuler une blessure',
        ],
        text: ['3 Shido cumulés = Hansoku-make (l’adversaire gagne)'],
      },
      {
        title: 'Hansoku-make', sub: 'Disqualification directe', kanji: '反則負け', art: 'carton', forbidden: true,
        points: [
          'Infraction grave mettant l’adversaire en danger', 'Kani-basami (ciseaux des jambes)', 'Kawazu-gake (projection en arrière avec jambe enroulée)',
        ],
      },
      {
        title: 'Les actions dangereuses', sub: 'Hansoku-make direct', art: 'interdit', forbidden: true,
        points: [
          'Toute attaque susceptible de blesser la colonne vertébrale', 'Ude-garami appliqué dans le mauvais sens (coude)',
          'Porter l’adversaire au-delà de la verticale et le laisser tomber sur la tête',
        ],
      },
      {
        title: 'Interdit debout', sub: 'Actes interdits', art: 'interdit', forbidden: true,
        points: [
          'Saisir directement la jambe sans action préalable', 'Attaques sur les articulations autres que le coude',
          'Étranglements et clés articulaires debout (sans transition au sol)',
        ],
      },
      {
        title: 'Interdit au sol', sub: 'Actes interdits', art: 'interdit', forbidden: true,
        points: ['Clé sur articulation autre que le coude', 'Prendre l’adversaire en pont (Kado-make)', 'Résister à une immobilisation en sortant de l’aire'],
      },
      {
        title: 'Pendant le combat', sub: 'Situations courantes', art: 'chrono-or',
        words: [
          ['Osaekomi', 'L’arbitre valide une immobilisation, le chrono démarre', '抑込'], ['Toketa', 'L’immobilisation est annulée, le chrono s’arrête', '解けた'],
          ['Matte', 'Arrêt du combat (judogis à remettre, hors limites, etc.)', '待て'], ['Soremade', 'Fin du temps, le score est figé', 'それまで'],
        ],
      },
      {
        title: 'Les gestes des valeurs', sub: 'Gestes de l’arbitre',
        pictures: [
          ['ippon', 'Ippon', 'Bras levé vers le haut, paume devant'], ['waza-ari', 'Waza-ari', 'Bras sur le côté, à hauteur d’épaule'],
          ['yuko', 'Yuko', 'Bras sur le côté, vers le bas à 45°'], ['osaekomi', 'Osaekomi', 'Bras tendu vers les combattants'],
        ],
      },
      {
        title: 'Les autres gestes', sub: 'Gestes de l’arbitre', art: 'shido',
        words: [
          ['Index pointé vers le judoka', 'Shido ou Hansoku-make'], ['Bras tendu, paume vers la table', 'Matte'],
          ['Bras agité de droite à gauche', 'Toketa (immobilisation annulée)'], ['Bras horizontal puis vers le vainqueur', 'Désignation'],
        ],
      },
      {
        title: 'Déroulement d’un combat', art: 'tatamis', ordered: true,
        points: [
          'Judokas en ligne, salut face à face (Rei)', 'Arbitre : « Hajime », le combat commence', '« Matte » si nécessaire (remise en tenue, hors limites…)',
          '« Soremade » : fin du combat, désignation du vainqueur', 'Judokas se saluent mutuellement',
        ],
      },
    ],
  },
]
