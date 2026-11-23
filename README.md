# Tapuscrit

Éditeur d'écriture sans distraction, façon machine à écrire rétro-moderne. Un seul `index.html`, sans dépendance : ouvre-le dans un navigateur.

Icône : `icon.html` la génère en three.js (machine à écrire portable menthe en 3D isométrique) et produit `favicon-32.png`, `icon-512.png` et `apple-touch-icon.png`.

- Thèmes de couleur (`THEMES` dans `index.html`, une ligne par palette Color Hunt) : Papier (défaut), Lagune, Lin, Pêche, Pétale, et en sombre Café noir, Braise, Ardoise, Grenat, Améthyste.
- Cinq polices au choix : Courier Prime, Special Elite, Cutive Mono, IBM Plex Mono, Space Mono. Chaque lettre a une légère irrégularité d'encrage et une animation de frappe.
- La phrase en cours est éclairée, le reste s'estompe. La ligne de frappe reste fixe à 60 % de l'écran et le texte remonte comme une feuille.
- Son de machine à écrire synthétisé en Web Audio, sans fichiers : touche, espace, retour arrière, et retour chariot avec sonnette. Trois machines au choix : lourde, légère, mécanique (frappe de la barre, tintement métallique, cliquet d'échappement). Un curseur règle le volume.
- ↑ et ↓ se déplacent par ligne affichée, en gardant la colonne, et le texte défile en conséquence.
- Compteur de mots, objectif optionnel avec barre de progression, et double sonnette quand l'objectif est atteint.
- Plein écran avec ⛶. La barre du bas s'efface pendant la frappe et revient quand la souris bouge.
- Après 10 s sans frapper, la bande de lumière bat doucement, comme un cœur au repos (~55 bpm, deux temps), et s’arrête à la première touche.
- La molette permet de relire le texte, et la frappe suivante ramène à la ligne en cours. Un clic sur une lettre y place le curseur.
- Plusieurs notes : « ＋ nouvelle » garde la note en cours et en ouvre une vide. « notes » ouvre la liste (titre modifiable, la date de dernière modification sert de titre par défaut), et on efface en deux clics (✕ puis « effacer ? »). « ↓ .txt » exporte la note ouverte. Option + ← / → passe à la note précédente / suivante (ordre de création, en boucle), avec un glissement dans le sens de la flèche.
- Sauvegarde automatique dans `localStorage` : `typewriter-notes` pour les notes, `typewriter-current` pour la note ouverte, `typewriter-focus` pour les réglages. L'ancien format à texte unique est migré en première note.
- ↑/↓, Début/Fin et Cmd+←/→ suivent les lignes affichées (la zone de saisie cachée fait 1 px de large, sa navigation native ne colle pas à l'affichage).

Réglages : survoler la barre du bas fait glisser une seconde rangée (thème, police, taille petite/moyenne/grande, son, modes), sans menu à ouvrir. `protos.html` garde les 4 variantes d'interface essayées.

Modes d'écriture :
- **Sonnette de marge** : un ding à ~6 caractères du bord droit, une fois par ligne.
- **Ruban rouge** (⌘/Ctrl+B) : ce qui est tapé ensuite s'affiche en rouge, jusqu'au début de la phrase suivante (ou d'une nouvelle ligne). Sur une sélection, ⌘B la passe en rouge, ou la remet en noir si elle l'était déjà.
- **Sans retour arrière** : effacer barre la lettre au lieu de la supprimer. Les lettres barrées ne comptent pas dans les mots et ne partent pas dans l'export.
- **Écriture à l'aveugle** : seule la phrase en cours reste visible.
- **Sprint** (dans la barre) : 10/15/25/45 min, fine barre de temps en haut, sonnette et mots écrits à la fin.
- **Série de jours** : mots écrits par jour (`typewriter-days`), affichés dans l'en-tête des notes (« 3 jours d'affilée · 240 mots aujourd'hui »).

Le rouge et le barré sont stockés comme plages `[début, fin)` sur la note (`marks`), pas dans le texte. Chaque modification est comparée au texte précédent pour décaler ces plages.

Pas encore fait : recherche dans les notes, export groupé, synchronisation entre appareils, vrais échantillons sonores.

## Langues

Interface en 10 langues (`i18n.js`) : anglais, chinois simplifié, espagnol, arabe, portugais, indonésien, français, japonais, russe, allemand. La langue du navigateur est détectée (anglais par défaut). Le menu « langue » de la barre dépliable affiche la langue en cours et permet d’en choisir une autre ; tant qu’on n’y touche pas, la langue suit celle du navigateur. Pluriels via `Intl.PluralRules`, dates et nombres au format local.

L'écriture s'adapte aussi :
- **Mots** : comptés avec `Intl.Segmenter`, qui découpe aussi le chinois et le japonais.
- **Phrases** : elles se terminent aussi sur 。！？.
- **Retour à la ligne** : possible entre deux idéogrammes.
- **Arabe et hébreu** : chaque paragraphe prend le sens de sa première lettre. Les lettres restent attachées : pas d'irrégularité d'encrage ni d'animation de frappe sur ces écritures. Les flèches, le clic et la sonnette de marge suivent le sens du paragraphe.

Les traductions ont été écrites sans relecture native : le chinois, le japonais, l'arabe et l'indonésien mériteraient une relecture.

## Intro

`intro.js` joue une animation à l'ouverture. Un bloc de prose française libre de droits est tiré au hasard parmi 10 extraits (Hugo, Rousseau, Proust, Flaubert, Baudelaire, Voltaire, Montaigne, Maupassant, Stendhal) et répété pour remplir le bloc, en lignes justifiées comme sur le poster *Gravity*.

Les lettres s'écoulent comme du sable : un cratère en V s'ouvre au milieu, les lettres tombent en filet et s'entassent en tas (une carte des hauteurs avec une règle d'avalanche). « Tapuscrit » apparaît dans l'espace libéré, puis tout s'efface sur l'éditeur, en ~6 s.

L'animation reprend les couleurs du thème et la police choisis. Une touche, un clic ou la molette la passe, et la touche tapée arrive quand même dans le texte. Pas d'intro si le système demande moins d'animations (`prefers-reduced-motion`), ni avec `?nointro` dans l'URL (tests).

Extraits cités de mémoire : à vérifier sur Wikisource.
