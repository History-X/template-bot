<div align="center">

# template-bot

**Le socle de ton prochain bot Discord.**

Une base JavaScript sans commande préinstallée, avec SQLite,<br>
des gestionnaires récursifs et une console aux couleurs pastel.

![Node.js](https://img.shields.io/badge/Node.js-%E2%89%A5%2020.17.0-8FB9E8?style=flat-square&logo=nodedotjs&logoColor=white)
![Discord.js](https://img.shields.io/badge/Discord.js-v14-AFCBFF?style=flat-square&logo=discord&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-Knex-F7B7D2?style=flat-square&logo=sqlite&logoColor=white)
[![Licence MIT](https://img.shields.io/badge/Licence-MIT-91A4BC?style=flat-square)](LICENSE)

[Installation](#installation) · [Développer avec une IA](#développer-avec-une-ia)

</div>

---

## Installation

Prérequis : **Node.js ≥ 20.17.0**, npm et un accès au dépôt privé.

~~~bash
git clone https://github.com/History-X/template-bot.git
cd template-bot
npm ci
cp .env.example .env
~~~

Sous PowerShell, utilise `Copy-Item .env.example .env` pour la copie.

Dans le [Discord Developer Portal](https://discord.com/developers/applications) :

1. Crée ton application et son bot, puis renseigne son token dans `TOKEN` du fichier `.env`.
2. Active **Server Members Intent** et **Message Content Intent**, utilisés par le `main.js` actuel.
3. Invite le bot avec les scopes **`bot`** et **`applications.commands`**, et les permissions nécessaires à ton projet.

Tu peux personnaliser l'activité du bot dans `config.json` → `system.status`, puis démarrer :

~~~bash
npm start
~~~

**0 commande chargée est normal** : la template fournit l'infrastructure, sans commande ni table métier préinstallée. SQLite, les gestionnaires, les logs pastel et l'anti-crash sont déjà en place.

Le fichier `.env` et les bases locales sont ignorés par Git. Garde tes tokens dans `.env`.

## Développer avec une IA

La documentation technique et les consignes de développement sont regroupées dans **[AGENTS.md](AGENTS.md)**.

Donne accès au projet à ton assistant, ou fournis-lui ce fichier avec les fichiers concernés, puis demande :

> Lis AGENTS.md, examine le code concerné, puis ajoute la fonctionnalité demandée en respectant l'infrastructure existante.

Tu y trouveras la structure du bot, la configuration détaillée, les exemples de commandes et d'événements, ainsi que les conventions pour SQLite et les interactions.

## Licence

[MIT](LICENSE) · Auteur : **Slay**.
