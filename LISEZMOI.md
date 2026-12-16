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
3. « Tirer les équipes » répartit **seulement les joueurs connectés** : quelqu'un qui ne veut pas jouer ne bloque rien. S'il se connecte plus tard, il rejoint automatiquement l'équipe la moins nombreuse.
4. L'équipe dont c'est le tour choisit un thème. **On termine le thème** (des questions faciles aux ★ difficiles) avant d'en choisir un autre ; ensuite c'est à l'autre équipe de choisir. « Qui est le plus susceptible de… » et « Défi rigolo » se glissent quand tu veux, comme intermèdes.
5. Après chaque « Révéler la réponse », tu vois, équipe par équipe, ce que chacun a répondu, en combien de secondes, et ses points. Pour les réponses écrites, touche ✓ ou ✗ à côté d'un joueur pour corriger (une faute d'orthographe, par exemple) : les points se recalculent.
6. « Fin de partie » affiche le podium des équipes et celui des joueurs.

## Les points
- **Questions à choix et vrai/faux** : 7 secondes (`qcmSeconds` dans `config.js`).
- **Réponses à écrire (texte ou nombre)** : 20 secondes (`libreSeconds`).
- Bonne réponse : de 1 à 2 points selon la rapidité (de 1,5 à 3 pour une question ★ difficile).
- Mauvaise réponse : 0 point. Pas de réponse à temps : −1 point pour l'équipe.
- Bonus « unanimité » : +1 si tous les membres de l'équipe ont juste.
- **Qui est le plus susceptible de…** : +1 par joueur qui a voté comme la majorité (20 secondes, `otherSeconds`).
- **Défi rigolo** : l'autre équipe donne une note de 0 à 3, que tu saisis.
- **Départage** : +1 à l'équipe de la personne la plus proche.
- Si les équipes n'ont pas le même nombre de joueurs, les points sont rééquilibrés automatiquement.
- Les boutons + et − à côté des scores (en haut) permettent de corriger à la main.
- Chaque téléphone affiche le classement des joueurs, avec un podium et sa propre place.

## Tester sans Supabase (mode démo)
Sans adresse ni clé dans `config.js`, le jeu passe en **mode démo** : seuls les onglets d'un même navigateur sont reliés.
Ouvre `animatrice.html` dans un onglet, puis `index.html?test=1`, `index.html?test=2`… dans d'autres onglets : chacun se comporte comme un téléphone différent.

## Repartir de zéro
Bouton « Nouvelle partie » dans l'écran d'accueil de la page animatrice (il faut toucher deux fois pour confirmer).
