<div align="center">

# template-bot

**Le socle de ton prochain bot Discord.**

Une base JavaScript sans commande préinstallée, avec SQLite,<br>
des gestionnaires récursifs et une console aux couleurs pastel.

![Node.js](https://img.shields.io/badge/Node.js-%E2%89%A5%2020.17.0-8FB9E8?style=flat-square&logo=nodedotjs&logoColor=white)
![Discord.js](https://img.shields.io/badge/Discord.js-v14-AFCBFF?style=flat-square&logo=discord&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-Knex-F7B7D2?style=flat-square&logo=sqlite&logoColor=white)
[![Licence MIT](https://img.shields.io/badge/Licence-MIT-91A4BC?style=flat-square)](LICENSE)

[Installation](#installation) · [Configuration](#configuration) · [Commandes](#ajouter-une-commande) · [Personnalisation](#personnalisation)

</div>

---

## Ce que contient la template

| Élément | Fonctionnement |
| :--- | :--- |
| **Commandes slash** | Chargement automatique des fichiers JavaScript, y compris dans les sous-dossiers. |
| **Événements** | Gestionnaire dédié aux événements du client et de son API REST. |
| **Base de données** | SQLite via Knex, avec des raccourcis pour les requêtes et le schéma. |
| **Interactions** | Contexte de commande commun, réponses initiales, différées et suivantes. |
| **Logs & anti-crash** | Date, contexte et pile d'appels disponible pour les erreurs. |
| **Développement** | Token de développement et déploiement sur un serveur de test. |
| **Console** | Bannière de démarrage, palette pastel centralisée et logs de commandes. |

Les fonctionnalités de ton bot restent à écrire. Aucune commande ni table métier n'est fournie.

## Installation

### 1. Récupérer le projet

Prérequis : **Node.js 20.17.0 minimum**, npm et un accès à ce dépôt privé.

```bash
git clone https://github.com/History-X/template-bot.git
cd template-bot
npm ci
```

### 2. Préparer le bot Discord

Dans le [Discord Developer Portal](https://discord.com/developers/applications), crée une application et son bot, puis récupère le token.

Le fichier `main.js` active les intents `GuildMembers` et `MessageContent`. Active donc **Server Members Intent** et **Message Content Intent** dans les paramètres du bot, ou adapte les intents de `main.js` aux besoins de ton projet.

Invite ensuite le bot sur ton serveur avec les scopes **`bot`** et **`applications.commands`**, et les permissions nécessaires à tes futures commandes.

### 3. Configurer et démarrer

Copie `.env.example` vers `.env` :

```bash
cp .env.example .env
```

Sous PowerShell, tu peux aussi utiliser `Copy-Item .env.example .env`.

Renseigne `TOKEN` dans `.env`, adapte `config.json`, puis démarre :

```bash
npm start
```

Le démarrage avec **0 commande chargée** est normal : le dossier de commandes est volontairement vide. Git ne conserve pas les dossiers vides ; le gestionnaire accepte également son absence après un clonage.

## Configuration

### Variables d'environnement

| Variable | Valeur initiale | Rôle |
| :--- | :--- | :--- |
| `TOKEN` | Vide | Token du bot utilisé en fonctionnement normal. |
| `DEV_TOKEN` | Vide | Token utilisé lorsque `dev_mode=true`. |
| `dev_mode` | `false` | Active le mode développement uniquement avec la valeur exacte `true`. |
| `DEPLOY_SLASH` | `false` | Synchronise les commandes avec Discord au démarrage lorsque la valeur est `true`. |

Le fichier `.env` est local et ignoré par Git. `.env.example` contient uniquement les noms des variables et leurs valeurs par défaut.

### Fichier `config.json`

| Paramètre | Rôle |
| :--- | :--- |
| `system.serverTestId` | Serveur de synchronisation des commandes en mode développement. |
| `system.serverOwnerId` | Serveur de synchronisation des commandes marquées `ownerOnly` en mode normal. |
| `system.status` | Texte d'activité affiché par le bot. |
| `devId` | Identifiants autorisés à exécuter les commandes de la catégorie `Owner`. |
| `database` | Configuration Knex : pilote SQLite, fichier et pool de connexions. |

La base utilise `./database.sqlite` par défaut. Le fichier est créé lors de la première opération qui ouvre la base. Aucune table métier n'est créée automatiquement, et les fichiers de base locaux sont ignorés par Git.

### Synchronisation des commandes

1. Ajoute tes commandes dans `src/slashCommands/`, directement ou dans tes propres catégories.
2. Mets `DEPLOY_SLASH=true`, puis démarre le bot pour les synchroniser.
3. Remets `DEPLOY_SLASH=false` après la synchronisation pour les démarrages suivants.

En mode normal, les commandes sont globales, à l'exception de celles marquées `ownerOnly`. En mode développement, elles sont regroupées sur `system.serverTestId`.

> La synchronisation remplace la liste de commandes sur la portée concernée. Une liste vide retire donc les commandes déjà enregistrées sur cette portée.

## Structure

```text
template-bot/
├── main.js                         # Point d'entrée et anti-crash
├── config.json                     # Configuration du bot et de SQLite
├── .env.example                    # Variables à copier dans .env
├── package.json
├── package-lock.json
└── src/
    ├── events/
    │   └── Client/                 # Connexion et interactions
    ├── managers/
    │   ├── Bot.js                 # Client Discord et initialisation
    │   ├── CommandContext.js      # Accès commun et réponses
    │   ├── Database.js            # Interface Knex
    │   ├── handlers/              # Chargement des commandes et événements
    │   ├── loggers/               # Logs généraux et de commandes
    │   ├── structures/            # Classes de base
    │   └── utils/                 # Couleurs, dates, fichiers et utilitaires
    ├── services/
    │   └── Client/                # Exécution des commandes et permissions
    └── slashCommands/             # À créer et organiser selon ton bot
```

## Ajouter une commande

Crée tes propres sous-dossiers dans `src/slashCommands/`. Exemple à adapter dans `src/slashCommands/Divers/bonjour.js` :

```js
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
        await ctx.send({
            content: 'Bonjour !',
            ephemeral: true
        });
    }
};
```

Cet exemple figure uniquement dans la documentation : aucune commande n'est installée dans la template.

Le contexte expose notamment `ctx.inter`, `ctx.options`, `ctx.guild`, `ctx.member`, `ctx.channel`, `ctx.database` et `ctx.utils`.

Pour une réponse différée, utilise `await ctx.inter.deferReply({ ephemeral: true })`, puis `await ctx.send(...)`. Le contexte complète la réponse différée ou utilise un message suivant si une réponse a déjà été envoyée. La visibilité d'une réponse différée est fixée au moment du `deferReply()`.

Pour réserver une commande aux propriétaires, associe **`ownerOnly: true`** et **`category: SlashCommand.Categories.Owner`**, puis configure `devId` et `system.serverOwnerId`. Le premier réglage détermine la portée de déploiement, le second déclenche le contrôle d'accès.

## Personnalisation

| À modifier | Fichier |
| :--- | :--- |
| Palette des logs et de la bannière | `src/managers/utils/Colors.js` |
| Activité du bot | `config.json` → `system.status` |
| Intents, partials et mentions | `main.js` |
| Catégories et options de base des commandes | `src/managers/structures/SlashCommands.js` |
| Configuration SQLite | `config.json` → `database` |

La palette actuelle associe **bleu pastel**, **blanc doux** et **rose clair**. Les couleurs sont centralisées pour changer le thème sans retoucher les gestionnaires.

## À propos des messages d'installation

Un avertissement de dépréciation concernant `prebuild-install` peut apparaître : il provient du pilote `sqlite3`. Ce pilote est conservé dans cette template. Les demandes de financement affichées par npm sont informatives.

Pour vérifier les vulnérabilités signalées au moment de ton installation :

```bash
npm audit
```

## Licence

[MIT](LICENSE) · Auteur : **Slay**.
