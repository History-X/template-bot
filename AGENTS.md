# Guide de développement

Ce fichier donne aux assistants IA et aux développeurs le contexte nécessaire pour modifier ce dépôt. Lire les fichiers concernés avant d'appliquer une modification ; maintenir ce guide si l'infrastructure évolue.

## Objectif et périmètre

Ce dépôt est une template de bot Discord, sans commande ni table métier préinstallée. Les commandes et les catégories de dossiers seront définies par chaque projet.

- Respecter le périmètre demandé ; conserver les composants génériques lors d'un nettoyage de fonctionnalités.
- Conserver SQLite avec le pilote `sqlite3` et Knex, sauf demande explicite de migration.
- Conserver l'anti-crash, les gestionnaires, les utilitaires et la palette validée.
- Ne pas réintroduire les anciennes fonctionnalités RP, rookie, présence, avertissements ou salons d'images.
- Garder le README court et consacré à l'installation ; placer les détails techniques ici.
- Les exemples de ce guide sont documentaires : ne pas les installer comme commandes par défaut.

## Stack et conventions

- JavaScript **CommonJS** : `require()` et `module.exports`.
- Node.js **≥ 20.17.0** ; Discord.js **14.x**, minimum déclaré **14.28.1**.
- Dépendances directes : `discord.js`, `knex`, `sqlite3`, `dotenv`, `chalk`.
- Recherche de fichiers et formatage des dates avec les modules natifs de Node.js ; ne pas réintroduire `fs-jetpack` ou `moment` pour ces usages.
- Utiliser les structures et utilitaires existants avant de créer une nouvelle abstraction.
- Ajouter une dépendance uniquement si le besoin le justifie ; conserver `package-lock.json` cohérent.

## Structure et démarrage

Démarrer le bot avec `node main.js` depuis la racine du projet.

~~~text
main.js
config.json
.env.example
src/
├── events/Client/              # clientReady et interactionCreate
├── managers/
│   ├── Bot.js                 # Client Discord, composants et initialisation
│   ├── CommandContext.js      # Accès commun et réponses aux interactions
│   ├── Database.js            # Interface Knex/SQLite
│   ├── handlers/              # EventsHandler et SlashCommandsHandler
│   ├── loggers/               # Logger et SlashLogger
│   ├── structures/            # Classes Event et SlashCommand
│   └── utils/                 # Couleurs, dates, fichiers et autres utilitaires
├── services/Client/            # Exécution des commandes et permissions
└── slashCommands/              # À créer et organiser selon les besoins
~~~

1. `main.js` crée le client et installe les gestionnaires d'erreurs globaux.
2. `Bot.js` charge `.env`, valide le token, initialise Knex et charge les événements et les commandes.
3. Le client se connecte à Discord.
4. `clientReady` déclenche les logs, l'activité, la bannière et, si demandé, la synchronisation des commandes.

Le fichier d'événement s'appelle `ready.js`, mais son nom d'événement est **`clientReady`**. Le niveau `logger.ready()` est un nom de log indépendant.

`FindJavaScriptFiles.js` recherche récursivement les fichiers `.js`, sans distinction de casse, et renvoie des chemins absolus triés. Un dossier absent renvoie une liste vide. Le dossier `src/slashCommands/` peut donc être absent après un clonage, puisque Git ne versionne pas les dossiers vides.

## Configuration

### Variables de .env

| Variable | Valeur initiale | Usage |
| :--- | :--- | :--- |
| `TOKEN` | Vide | Token en mode normal. |
| `DEV_TOKEN` | Vide | Token lorsque `dev_mode=true`. |
| `dev_mode` | `false` | Seule la chaîne exacte `true` active le mode développement. |
| `DEPLOY_SLASH` | `false` | Seule la chaîne exacte `true` active la synchronisation au démarrage. |

Ne pas traiter une chaîne `false` comme un booléen vrai. Ne pas afficher les tokens ni les copier dans la documentation. Maintenir `.env.example` sans secrets.

### config.json

| Paramètre | Usage |
| :--- | :--- |
| `system.serverTestId` | Serveur de synchronisation en développement. |
| `system.serverOwnerId` | Serveur des commandes marquées `ownerOnly` en fonctionnement normal. |
| `system.status` | Texte d'activité du bot. |
| `devId` | Utilisateurs autorisés pour les commandes de catégorie `Owner`. |
| `database` | Configuration Knex : pilote, fichier SQLite, valeurs nulles et pool. |

`main.js` définit les intents, partials et mentions autorisées. Ses intents actuels comprennent `GuildMembers` et `MessageContent` : les options privilégiées correspondantes doivent être activées dans le portail Discord, ou les intents adaptés à la demande.

## Commandes et synchronisation

Les fichiers de commandes exportent une classe dérivée de `SlashCommand`. Le constructeur reçoit le gestionnaire ; les options sont transmises à `super(handler, options)`. La méthode d'exécution est **`async run(ctx)`**.

Exemple pour `src/slashCommands/Divers/bonjour.js` — adapter le chemin d'import si la profondeur du dossier change :

~~~js
const SlashCommand = require('../../managers/structures/SlashCommands');

module.exports = class Bonjour extends SlashCommand {
    constructor(handler) {
        super(handler, {
            name: 'bonjour',
            description: 'Répond avec un message.',
            type: 1,
            category: SlashCommand.Categories.Divers
        });
    }

    async run(ctx) {
        await ctx.send({ content: 'Bonjour !', ephemeral: true });
    }
};
~~~

Les options comprennent les noms/descriptions et leurs traductions, `options`, `dm_permission`, `disableSlash`, `ownerOnly`, `category`, `user_permissions` et `bot_permissions`. Fournir les permissions sous forme de noms Discord.js, par exemple `ManageMessages` ou `EmbedLinks`.

Les catégories existantes sont `Divers`, `Admin`, `Owner` et `Hidden`. Elles ne nécessitent pas de dossiers portant ces noms. `hiddenInHelp` est actuellement une option sans consommateur : aucune commande d'aide n'est fournie.

L'exécution actuelle dans `SlashCommandsService` accepte les interactions de chat avec `isChatInputCommand()`. Le service vérifie le contexte serveur et les permissions du bot, crée le contexte et journalise l'exécution. Ne pas supposer que les menus contextuels sont exécutés simplement parce que le sérialiseur reconnaît les types 2 et 3.

### Commandes propriétaire

Pour combiner restriction d'accès et portée de déploiement, définir ensemble :

- `ownerOnly: true` pour la portée de déploiement ;
- `category: SlashCommand.Categories.Owner` pour le contrôle d'accès ;
- `devId` et `system.serverOwnerId` dans la configuration.

Ces deux options de commande sont indépendantes dans le code actuel.

### Déploiement

Avec `DEPLOY_SLASH=true`, le démarrage synchronise la liste des commandes :

- Bot de développement : commandes regroupées sur `system.serverTestId`.
- Bot normal : commandes globales ; commandes `ownerOnly` sur `system.serverOwnerId`.

Le gestionnaire choisit actuellement la portée en comparant le token du client à `DEV_TOKEN`, puis à `TOKEN`. Prévoir des tokens distincts pour les deux bots afin de ne pas rendre ce choix ambigu.

La synchronisation **remplace** la liste sur la portée concernée. Une liste vide supprime les commandes déjà enregistrées sur cette portée. Remettre `DEPLOY_SLASH=false` après la synchronisation pour éviter de la répéter aux démarrages suivants.

## Contexte et interactions

`CommandContext` expose `client`, `command`, `inter`, `options`, `config`, `database`, `utils`, `messageFormatter`, `guild`, `me`, `user`, `member` et `channel`. Les raccourcis `getMember`, `getChannel`, `getRole` et `getGuild` consultent les caches.

Utiliser `await ctx.send(...)` :

- Une chaîne produit par défaut une réponse privée initiale.
- Un objet permet de préciser le contenu, les composants et la visibilité.
- Si une réponse est différée et encore sans réponse finale, `send()` utilise `editReply()`.
- Si une réponse existe déjà, il utilise `followUp()` et reprend sa visibilité si aucune option de visibilité n'est fournie.
- L'envoi initial est attendu avant de récupérer le message.

Pour une opération longue, différer avec `await ctx.inter.deferReply({ ephemeral: true })`, puis appeler `await ctx.send(...)`. La visibilité de la réponse différée est définie au moment du `deferReply()`.

`ctx.success()` et `ctx.error()` utilisent `MessageFormatter`. Éviter les réponses doubles et les envois directs au salon lorsqu'une réponse à l'interaction est attendue.

## Événements

Les fichiers sous `src/events/` exportent une classe dérivée de la structure `Events`. Leur constructeur reçoit le client et définit le nom via `super(client, nom)`. Leur méthode d'exécution est `handle(...args)`.

~~~js
const Event = require('../../managers/structures/Events');

module.exports = class Exemple extends Event {
    constructor(client) {
        super(client, 'nomEvenementDiscord');
    }

    async handle(...args) {
        // Implémenter uniquement le comportement demandé.
    }
};
~~~

Le chemin d'import de cet exemple suppose un fichier dans un sous-dossier direct de `src/events/`. Le troisième argument `rest=true` du constructeur de base cible `client.rest` au lieu du client.

Le gestionnaire d'événements ignore les fichiers dont le nom commence par `_`. Le gestionnaire de commandes n'a pas cette exclusion.

## SQLite

Utiliser `ctx.database` ou `this.database` dans les événements. Le pilote actuel est **`sqlite3`**, via Knex ; la connexion par défaut pointe vers `./database.sqlite`.

- `table(nom)` renvoie un constructeur de requête Knex.
- `hasTable(nom)` vérifie l'existence d'une table.
- `upColumn(...)` ajoute une colonne absente ; types gérés : `string`, `integer`, `bigInteger`, `boolean`, `json`.
- `dropColumn(...)` retire une colonne existante.
- Malgré son nom, `deleteTable(nom, ...conditions)` **supprime des lignes correspondant aux conditions**, pas la table.
- L'instance Knex est disponible via `database.knex` pour les autres opérations de schéma.

L'initialisation ne crée aucune table métier. Les fonctionnalités qui ont besoin de données doivent prévoir explicitement leur schéma. Les fichiers SQLite et leurs fichiers auxiliaires sont ignorés par Git.

## Logs, erreurs et apparence

`Logger` fournit `log`, `warn`, `error`, `debug`, `cmd`, `ready` et `lang`. Utiliser `logger.error(error, contexte)` pour conserver les détails de l'erreur et sa pile lorsqu'elle est disponible.

`main.js` journalise `unhandledRejection`, `uncaughtException` et les échecs de démarrage. L'anti-crash actuel n'effectue pas de redémarrage automatique et ne garantit pas qu'un état interne défectueux soit réparé.

Conserver la palette de `src/managers/utils/Colors.js` : cadre bleu pastel, libellés bleu clair, texte blanc doux, accents roses. Toute modification de thème demandée passe par ce fichier commun. La bannière adapte sa largeur aux valeurs affichées.

Les dates locales restent au format `DD-MM-YYYY HH:mm:ss`, via `FormatDate.js`.

## Validation et entretien

- Pour l'installation reproductible : `npm ci`.
- Pour les fichiers JavaScript modifiés : `node --check chemin/du/fichier.js`.
- Vérifier le comportement concerné avec des contrôles adaptés ; pour SQLite, une base `:memory:` permet de vérifier les requêtes sans toucher aux données locales.
- Utiliser `npm audit` pour connaître les vulnérabilités signalées au moment du contrôle.
- Le script `npm test` est actuellement un placeholder qui échoue : ne pas le présenter comme une suite de tests existante.
- Un warning `prebuild-install` provient du pilote SQLite conservé ; ne pas masquer globalement les avertissements pour le faire disparaître.
- Ne pas versionner `.env`, `node_modules`, les tokens, les bases locales ou leurs fichiers auxiliaires. `.env.example` doit rester utilisable sans contenir de secrets.

Si un changement modifie les chemins, les contrats de commande/événement, les variables ou les dépendances, mettre à jour ce guide et les instructions de démarrage concernées.
