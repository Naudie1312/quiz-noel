# Quiz de Noël en direct – mode d'emploi

## Ce que contient le dossier

| Fichier | Rôle |
|---|---|
| `index.html` | La page des joueurs (celle du QR code) |
| `animatrice.html` | Ta page pour piloter le jeu (code secret : **2512**) |
| `js/config.js` | **Le seul fichier à modifier** : adresse et clé Supabase |
| `js/quiz-data.js` | Toutes les questions (chargé uniquement par la page animatrice) |
| `js/avatars.js` | Les avatars de la famille |
| `js/host.js`, `js/player.js`, `js/net.js`, `css/style.css` | Le fonctionnement du jeu |

## Mise en place (une seule fois)

### 1. Supabase
1. Crée un nouveau projet gratuit sur supabase.com (nom conseillé : `quiz-noel`).
2. Dans les réglages du projet, section des clés d'API, copie l'**adresse du projet** (Project URL) et la **clé publique** (anon ou publishable).
3. Colle-les dans `js/config.js`, entre les guillemets de `supabaseUrl` et `supabaseAnonKey`.
4. Aucune table à créer : le jeu utilise seulement la diffusion en temps réel (Realtime › Broadcast).
5. Si les téléphones restent sur « Connexion perdue », vérifie dans les réglages Realtime que les canaux publics sont autorisés (option « canaux privés uniquement » désactivée).

La clé publique est faite pour être visible dans une page web : elle ne donne accès à aucune donnée.

### 2. GitHub Pages
1. Crée un dépôt (par exemple `quiz-noel`) et envoie-y tout le contenu du dossier.
2. Dans le dépôt : Settings › Pages › Source : « Deploy from a branch », branche `main`, dossier `/ (root)`.
3. Après une minute, le site est en ligne :
   - Joueurs : `https://TON-PSEUDO.github.io/quiz-noel/`
   - Animatrice : `https://TON-PSEUDO.github.io/quiz-noel/animatrice.html`

Avec un compte GitHub gratuit, le dépôt doit être public (les prénoms et avatars seront donc visibles par qui trouve l'adresse). Si tu préfères un dépôt privé, Cloudflare Pages fonctionne de la même façon.

## Le soir du jeu
1. Ouvre la page animatrice sur l'ordinateur branché à la télé, entre le code **2512**.
2. Le QR code s'affiche : chacun le scanne et touche son avatar.
3. « Tirer les équipes » répartit **seulement les joueurs connectés**. Quelqu'un qui se connecte plus tard rejoint automatiquement l'équipe la moins nombreuse.
4. **Le jeu se joue en manches.** À chaque manche, l'équipe dont c'est le tour choisit un thème, et on enchaîne **6 questions** de ce thème (`questionsParManche` dans `config.js`). Le thème est ensuite grisé jusqu'à la manche suivante, et c'est à l'autre équipe de choisir. Quand tous les thèmes ont été joués, le bouton « Lancer la manche suivante » apparaît : les questions déjà posées ne reviennent jamais, et elles deviennent plus difficiles au fil des manches.
5. « Qui est le plus susceptible de… » et « Défi rigolo » se glissent quand tu veux, comme intermèdes.
6. Après chaque « Révéler la réponse », tu vois, équipe par équipe, ce que chacun a répondu, en combien de secondes, et ses points. Pour les réponses écrites, touche ✓ ou ✗ à côté d'un joueur pour corriger : les points se recalculent.
7. En haut de l'écran, à tout moment :
   - **+ et −** à côté de chaque équipe : ajouter ou retirer 1 point ;
   - **⏸ Pause** : tout se fige, minuteur compris, et les téléphones affichent « Petite pause » ; **▶ Reprendre** pour continuer ;
   - **⏹ Arrêter le jeu** (toucher deux fois pour confirmer) : affiche directement le podium.

## Les points
- **Questions à choix et vrai/faux** : 15 secondes (`qcmSeconds`).
- **Réponses à écrire (texte ou nombre)** : 30 secondes (`libreSeconds`).
- Bonne réponse : de 1 à 2 points selon la rapidité (de 1,5 à 3 pour une question ★ difficile).
- Mauvaise réponse : 0 point. Pas de réponse à temps : −1 point pour l'équipe.
- Bonus « unanimité » : +1 si tous les membres de l'équipe ont juste.
- **Qui est le plus susceptible de…** : +1 par joueur qui a voté comme la majorité (15 secondes, `otherSeconds`).
- **Défi rigolo** : l'autre équipe donne une note de 0 à 3, que tu saisis.
- **Départage** : +1 à l'équipe de la personne la plus proche.
- Si les équipes n'ont pas le même nombre de joueurs, les points sont rééquilibrés automatiquement.
- Chaque téléphone affiche le classement des joueurs, avec un podium et sa propre place.

## Tester sans Supabase (mode démo)
Sans adresse ni clé dans `config.js`, le jeu passe en **mode démo** : seuls les onglets d'un même navigateur sont reliés.
Ouvre `animatrice.html` dans un onglet, puis `index.html?test=1`, `index.html?test=2`… dans d'autres onglets : chacun se comporte comme un téléphone différent.

## Repartir de zéro
Bouton « Nouvelle partie » dans l'écran d'accueil de la page animatrice (il faut toucher deux fois pour confirmer).

## Nouveautés (17/12)
- Tirage des équipes équilibré : Aïdan et Nathanaël jamais ensemble, Marie répartie, adultes en alternance.
- Après le tirage, touche un joueur pour le faire passer dans l'autre équipe (écran « équipes » et écran de choix du thème).
- Sons sur la télé : tic-tac des 5 dernières secondes, carillon à la révélation, fanfare au podium. Bouton 🔊/🔇 en haut.
- Confettis au podium final (télé + téléphones de l'équipe gagnante).
