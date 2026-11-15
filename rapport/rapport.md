---
title: "Projet de Techno Web 2"
subtitle: "Craft Together"
author: ["\\small LE BLAIS Tom", LESTERLIN Maximilien, GOUZOU--HELLOT Morgan]
date: "\\today"
lang: "fr"
titlepage-rule-color: "e42618"
numbersections: true
---

## Spécifications

Craft Together®[^1] est un jeu de combinaison d'éléments inspiré de *Little Alchemy®*[^2], où le but est de découvrir un maximum de ressources en les mélangeant. Chaque ressource découverte permet de débloquer de nouvelles ressources et combinaisons. La particularité de Craft Together est la possibilité pour les joueurs d'ajouter leurs propres ressources et combnaisons au jeu.

[^1]: pas vraiment une marque déposée
[^2]: [littlealchemy.com](https://littlealchemy.com/).

### Spécifications fonctionnelles

Le site devra proposer les fonctionnalités suivantes :

#### Authentification

Un utilisateur peut jouer en tant que :

- simple visiteur
- utilisateur déjà enregistré
- administrateur

Un utilisateur peut s'enregistrer pour pouvoir sauvegarder sa progression dès
qu'il découvre de nouvelles recettes. Il peut aussi consulter son profil et les
différentes statistiques de ses sauvegarde de jeu.

#### Manipulation des ressources

Le jeu propose une interface permettant de manipuler des ressources.

D'un côté, il y a l'**inventaire** (*Inventory*) contenant l'ensemble des
ressources que le joueur "connais". On démarre la partie avec 4 ressources de bases :
l'*Air*, l'*Eau*, le *Feu* et la *Terre*.

De l'autre côté il y a l'**établi** (*Workbench*), un espace où il est
possible de manipuler les ressources (sélection en boîte possible) :

- On peut ajouter des ressource de l'inventaire vers l'établi
- On peut déplacer des ressources au sein de notre établi
- On peut retirer des ressources de notre établi (qui seront toujours dans notre
  inventaire)
- On peut combiner des ressource pour former une nouvelle ressource

Au moment où on combine deux ressources, il y a 3 scénarios possibles :

- **Scénario 1** : La combinaison est déjà présente dans l'inventaire, dans ce
  cas on supprime les deux ressources pour laisser place à la ressource
  résultante.

- **Scénario 2** : La combinaison n'est pas présente dans l'inventaire,
  mais a déjà été réalisée par un autre joueur, au fait comme dans le premier
  cas, en ajouter la ressource résultante à l'inventaire.

- **Scénario 3** : La combinaison n'est pas présente dans l'inventaire et n'a
  jamais été réalisée par un autre joueur. Dans ce cas on demande à
  l'utilisateur créer la nouvelle ressource résultante avec un nom et un émoji.
  Deux contraintes :
  - Cela est possible uniquement si le joueur est connecté.
  - Un joueur ne peut pas faire de nouvelle combinaison avec une ressource qu'il
    a déjà réalisée lui-même

Un joueur peut consulter son inventaire en appliquant des filtres (ressources
débloquées, réalisées, cachées) et des tris (par récence de découverte, par nom,
par émoji, ordre aléatoire).

#### Sauvegardes et statistique

Un joueur connecté peut avoir jusqu'à 3 sauvegardes différentes dans lesquelles
il n'a pas nécessairement débloquées les mêmes ressources (inventaires
différents). Il peut ainsi réinitialiser sa sauvegarde en supprimant toute sa
progression.  

Depuis son inventiare, un joueur peut savoir qui a réalisée chaque ressource
qu'il a débloqué ainsi que leur recette. La **recette** d'une ressource est
l'ensembles des combinaisons nécessaires pour l'obtenir.

Un joueur peut consulter ses statistiques telles que :

- le nombre de recettes découvertes
- le nombre restant de recettes à découvrir
- le nombre de recettes qu'il a lui même réalisées

#### Gestion des ressources

Les ressources peuvent être modérées par les administrateurs, ils peuvent
ajouter, modifier et supprimer des ressources.

Supprimer une ressource implique de supprimer toutes les ressources qui
contiennent celle ci dans leur recette (suppression en cascade) ainsi que
supprimer les ressources dans les inventaires des joueurs.

### Spécifications d'interface

maquettes figma

### Spécifications opérationnelles

- Sécurité MDP sel HASH
- gestion des erreurs
- ergonomie
- fiabilité
- persistance

### Spécifications des rôles des acteurs/utilisateurs

![Diagramme de cas d'utilisation](./uml/usecase.svg)

## Conception

Nam malesuada neque nunc, eu sollicitudin risus tempus in. Maecenas vel sapien in augue porta tincidunt a sit amet elit. Nulla eget ante ante.

### Diagrammes de séquence pour les fonctionnalités les plus importante

![Diagramme de séquence de création de compte](./uml/creation_compte.svg)

![Diagramme de séquence de connexion](./uml/connexion.svg)

![Diagramme de séquence de combinaison de 2 éléments](./uml/combinaison.svg)

### Diagramme de navigation

![Diagramme de navigation](./uml/navigation.svg)

### Diagramme(s) de classes, packages

![Diagramme de classe](./uml/class.svg)

![Diagramme de paquetage](./uml/package.svg)

### Représentation logique de la base de données

![Représentation logique base de données](./uml/database.svg)

Les progressions sont stockées dans la table `advancement`. Il y a un tuple pour
chaque joueur et chaque ressource qu'il a débloqué. La colonne `save` représente
les sauvegardes dans lesquelle la ressource en question du joueur est débloquée.
Il s'agit d'un bit monté tel que les trois derniers bits indiques dans quelle(s)
sauvegarde elle sont enregistrer. Par exemple pour une valeur save à 6 on a :

| save 8 | save 7 | save 6 | save 5 | save 4 | save 3 | save 2 | save 1 |
| :----: | :----: | :----: | :----: | :----: | :----: | :----: | :----: |
|    `0` |    `0` |    `0` |    `0` |    `0` |    `1` |    `1` |    `0` |

Savegarde 2 et 3.

Cette dénormalisation permet de diminuer la redondance des tuples pour chaque
sauvegarde du joueur.
