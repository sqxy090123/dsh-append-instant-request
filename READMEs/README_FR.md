[English](../README.md) | [简体中文](README_CN.md) | [日本語](README_JA.md) | [Español](README_ES.md) | Français | [Deutsch](README_DE.md) | [Русский](README_RU.md) | [Português](README_PT.md)

> [!WARNING]
> **Ce plugin n'est plus maintenu.** DeepSeek Harness 0.4.0-rc.1 prend désormais en charge nativement l'envoi immédiat des messages en file d'attente ; l'injection d'informations ajoutées fournie par ce plugin est intégrée. Mettez à jour DSH et désinstallez ce plugin. Le dépôt reste disponible à titre de référence, et la maintenance pourrait reprendre si la fonction native s'avère insuffisante.

# Demande d’ajout immédiate

Lorsque DeepSeek Harness exécute un outil et que l’utilisateur envoie des messages qui entrent dans la file d’attente, celle-ci reste intacte. Cliquez sur le bouton d’envoi en forme d’avion en papier d’un message en attente (Steer / envoyer immédiatement) pour le déplacer dans la liste d’envoi de l’étape suivante. Le plugin fusionne les messages sélectionnés en une injection de contexte « Informations ajoutées », dans l’ordre des clics. Les messages non cliqués restent dans la file d’attente et sont traités au tour suivant.

![Aperçu français de la ligne d’injection de contexte](../docs/preview.fr.png)

## Installation

Installez depuis npm :

```sh
npm install dsh-append-instant-request
dsh plugin add dsh-append-instant-request
```

Ou directement depuis GitHub :

```sh
dsh plugin add github:sqxy090123/dsh-append-instant-request
```

Dans la page **Plugins** de DSH, choisissez **Ajouter un plugin** et pointez vers le répertoire de ce dépôt. Le répertoire `dist/` contient également le paquet généré par `npm pack`.

## Comportement

- Pendant l’exécution d’outils, la file d’attente `next-turn` n’est pas consommée automatiquement ; tous les messages restent en attente par défaut jusqu’au tour suivant.
- Un clic sur le bouton en forme d’avion en papier d’un message le déplace dans la liste d’envoi de l’étape suivante. Plusieurs clics sont ordonnés selon l’ordre des clics.
- Avant la requête suivante au modèle, seuls les messages utilisateur sélectionnés sont fusionnés en un message de contexte dont la source est « Informations ajoutées ».
- Le message injecté s’affiche sous forme de ligne « Injection de contexte ». En le dépliant, on voit la saisie d’origine, numérotée et séparée par des sauts de ligne.
- Le texte de l’injection destiné au modèle reste en anglais. Le titre de la ligne, le libellé de source et le résumé suivent la langue de l’interface DSH : anglais, chinois simplifié, japonais, espagnol, français, allemand, russe et portugais.
- Les messages non cliqués ne sont ni déplacés ni supprimés ; ils suivent le comportement normal de la file DSH pour le tour suivant.
- Si l’étape des messages sélectionnés est rejetée ou annulée, le mécanisme de retour claim de DSH remet les messages dans la file d’attente.
- Aucun bouton distinct n’est ajouté à la ligne de file ; le bouton existant en forme d’avion en papier (action interne `steer`) est réutilisé comme « envoyer immédiatement ».

## Limitations connues

- La fusion en « Informations ajoutées » s’applique uniquement aux tours du modèle qui appellent des outils. Un clic sur « envoyer immédiatement » pendant une réponse textuelle ordinaire conserve le comportement Steer normal de DSH.
- Nécessite le comportement de DSH `0.4.0-alpha.2` pour `agent/pre-step`, `agent/turn-stopping` et `session/event`.

## Licence

MIT
