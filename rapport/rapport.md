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

#### Authentification

Un utilisateur peut jouer en tant que :

- simple visiteur
- utilisateur déjà enregistré
- administrateur

Un utilisateur peut s'enregistrer pour pouvoir sauvegarder sa progression dès
qu'il découvre de nouvelles combinaison de ressources. Il peut aussi consulter
son profil et les différentes statistiques de ses sauvegarde de jeu.

#### Manipulation des ressources

Le jeu propose une interface permettant de manipuler des ressources.

D'un côté, il y a l'**inventaire** (*Inventory*) contenant l'ensemble des
ressources que le joueur a découvert. On démarre la partie avec 4
**ressources de bases** : *Air*, *Eau*, *Feu* et *Terre*.

De l'autre côté, il y a l'**établi** (*Workbench*), un espace où il est
possible de manipuler les ressources (sélection en boîte possible) :

- On peut ajouter des ressource de l'inventaire vers l'établi
- On peut déplacer des ressources au sein de notre établi
- On peut retirer des ressources de notre établi (cela ne les retire pas de
  l'inventaire)
- On peut combiner des ressource pour former une nouvelle ressource

Au moment où on combine deux ressources, il y a 3 scénarios possibles :

- **Scénario 1** : La combinaison est déjà présente dans l'inventaire, dans ce
  cas on supprime les deux ressources pour laisser place à la ressource
  résultante.

- **Scénario 2** : La combinaison n'est pas présente dans l'inventaire,
  mais a déjà été réalisée par un autre joueur, on fait comme dans le premier
  scénario, en ajoutant en plus la ressource résultante à l'inventaire. La
  progression du joueur est alors mise à jour.

- **Scénario 3** : La combinaison n'est pas présente dans l'inventaire et n'a
  jamais été réalisée par un autre joueur. Dans ce cas on demande au joueur de
  créer la nouvelle ressource résultante avec un nom et un
  émoji ou de proposer une ressource déjà existante. Deux contraintes :
  - Cela est possible uniquement si le joueur est connecté.
  - Un joueur ne peut pas faire de nouvelle combinaison avec une ressource qu'il
    a déjà réalisée lui-même.

Un joueur peut consulter son inventaire en appliquant des filtres (ressources
débloquées, réalisées, cachées) et des tris (par récence de découverte, par nom,
par émoji ou dans un ordre aléatoire).

#### Sauvegardes et statistiques

Un joueur connecté peut avoir plusieurs sauvegardes différentes dans lesquelles
il n'a pas nécessairement débloquées les mêmes ressources (inventaires
différents pour chaque sauvegarde). Il peut ainsi réinitialiser sa sauvegarde
en supprimant toute sa progression.  

Depuis son inventaire, un joueur peut savoir qui a réalisé chaque ressource
qu'il a débloqué ainsi que leur recette. La **recette** d'une ressource est
l'ensembles des combinaisons nécessaires pour l'obtenir.

Un joueur peut consulter ses statistiques telles que :

- le nombre de combinaisons découvertes
- le nombre de combinaisons restantes à découvrir
- le nombre de combinaisons qu'il a lui-même réalisées

#### Gestion des ressources

Les ressources peuvent être modérées par les administrateurs, ils peuvent
ajouter, modifier et supprimer des ressources.

Supprimer une ressource implique de supprimer toutes les recettes qui la
contient (suppression en cascade).

### Spécifications d'interface

#### Maquette fonctionelle

![Premier visuel de notre plateau de jeu](./images/board.png)

![Maquette fonctionelle - Page de connexion / inscription ](./images/maquette/login.png)

![Maquette fonctionelle - Page du plateau de jeu ](./images/maquette/board.png)

![Maquette fonctionelle - Page du profil ](./images/maquette/profil.png)

#### Inspiration et premier aperçu

Nous avions préalablement sélectionné plusieurs images d’inspiration afin de définir le style visuel et l’ambiance que nous souhaitions donner à notre page. À partir de ces références, nous avons utilisé l'IA pour générer un premier aperçu du rendu envisagé. Ce visuel nous servira de base d’inspiration pour concevoir et réaliser notre propre page, tout en adaptant les éléments à nos besoins et à notre vision du projet.

![Maquette (Généré par IA) - Page de connexion / inscription](./images/maquette/claude/login.png)


### Spécifications opérationnelles

#### Sécurisation des données et accès utilisateurs
La sécurité des données et des comptes utilisateurs doit être assurée afin de protéger les informations personnelles ainsi que la progression des joueurs.

Les mots de passe ne devront jamais être stockés en claire dans la base de données. Ils devront être chiffré avec un algorithme de hachage sécurisé, appuyer d'un sel pour une protection maximal.

Les différentes fonctionnalités seront contrôlées en fonction du rôle de l'utilisateur (visiteur, joueur enregistré ou administrateur). Les utilisateurs devront pouvoir uniquement consulter et modifier leurs propres sauvegardes. Les fonctionnalités d'administration devront être réservées aux personnes disposant des privilèges nécessaires.

Enfin, les échanges de données entre le serveur et le client devront être sécurisés dans le but de limiter les risques de triche ou de récupération d'informations non controlées.

#### Gestion des erreurs
Le site devra être capable de détecter et de gérer les différentes erreurs, afin d'éviter les interruptions de jeu et d'informer le joueur.

Les informations saisies par les utilisateurs devront être vérifiées avant leur traitement ou leur enregistrement. En cas de données invalides ou d'opération impossible, un message explicatif devra être affiché afin d'informer l'utilisateur du problème.

De même, les erreurs liées à la connexion, à l'enregistrement d'une sauvegarde ou à la manipulation des ressources devront être prises en charge sans provoquer de perte de progression.

#### Ergonomie et accessibilité de l'interface utilisateur
L'interface du jeu devra être intuitive et agréable à utiliser afin de permettre aux joueurs de comprendre rapidement son fonctionnement.

La navigation entre les différentes pages devra être simple. Les éléments interactifs, notamment l'inventaire et l'établi, devront être facilement identifiables et manipulables.

Les informations importantes, telles que les ressources disponibles, les nouvelles découvertes et les messages de confirmation ou d'erreur, devront être clairement présentées.

#### Fiabilité du système et intégrité des données
Le système devra garantir la cohérence et l'exactitude des données afin d'assurer le bon fonctionnement du jeu avec une vérification coté serveur.

Les ressources, leurs recettes et les inventaires des joueurs devront rester cohérents tout le long de la partie. Une recette ne devra pas être enregistrée plusieurs fois et les ressources présentes dans les inventaires devront toujours correspondre à des ressources existantes.

Les opérations de combinaison devront être traitées de manière fiable, notamment lorsque plusieurs joueurs réalisent simultanément une même combinaison. Le système devra éviter la création de doublons ou l'enregistrement de données contradictoires.

Enfin, les opérations de modification et de suppression des ressources devront prendre en compte leurs éventuelles dépendances. La suppression d'une ressource devra notamment entraîner le traitement des recettes qui en dépendent ainsi que des inventaires concernés, conformément aux règles définies dans les spécifications fonctionnelles.

#### Persistance et conservation des données utilisateurs
Les données importantes du jeu devront être conservées afin de permettre aux utilisateurs de retrouver leur progression lors de leurs prochaines connexions.

Les comptes utilisateurs, les ressources découvertes, les recettes réalisées et les statistiques devront être enregistrés.

Chaque sauvegarde devra conserver indépendamment la progression du joueur, notamment les ressources débloquées et les informations associées. La sélection d'une sauvegarde devra permettre de retrouver l'état correspondant à la dernière progression enregistrée.

Les modifications effectuées au cours d'une partie devront être enregistrées afin d'éviter que le joueur perde sa progression lorsqu'il quitte le site.

La réinitialisation d'une sauvegarde devra uniquement affecter la progression associée à celle-ci, sans modifier les autres sauvegardes du joueur.

#### Optimisation des performances et des temps de réponse
Le site devra avoir des performances suffissante pour garantir une utilisation fluide et agréable du jeu.

Les requêtes effectuées auprès de la base de données devront également être optimisées afin de limiter les ralentissements et de garantir une expérience utilisateur satisfaisante.

Un système de cache devra être mis en place afin de conserver temporairement certaines données et d'éviter de répéter inutilement les mêmes requêtes auprès de la base de données. Cela permettra de réduire la charge du serveur et d'améliorer les performances du site.

#### Compatibilité avec les navigateurs et les différents supports
L'interface devra s'adapter aux différentes tailles et type d'écran afin de permettre une utilisation sur ordinateur ou sur mobile.

Les fonctionnalités principales du jeu, notamment la manipulation des ressources dans l'inventaire et sur l'établi, devront rester utilisables quel que soit le support utilisé.

### Spécifications des rôles des acteurs/utilisateurs

![Diagramme de cas d'utilisation](./uml/usecase.svg){width=100% height=40%}

## Conception

Nam malesuada neque nunc, eu sollicitudin risus tempus in. Maecenas vel sapien in augue porta tincidunt a sit amet elit. Nulla eget ante ante.

### Diagrammes de séquence pour les fonctionnalités les plus importante

![Diagramme de séquence de création de compte](./uml/creation_compte.svg)

![Diagramme de séquence de connexion](./uml/connexion.svg)

![Diagramme de séquence de combinaison de 2 éléments](./uml/combinaison.svg)

La gestion des erreurs n'est pas spécifiée dans le diagramme pour éviter d'encombrer trop le schéma. À chaque erreur (Insertion impossible, erreur quelonque) l'erreur est remontée jusqu'à l'utilisateur avec un message d'erreur adapté sans la trame complète de l'erreur.

### Diagramme de navigation

![Diagramme de navigation](./uml/navigation.svg)

### Diagramme de package et de classes

#### Package API

Le package `api` représente toute la logique métier côté serveur.

![Diagramme du package `api`](./uml/package-api.svg)

![Diagramme de classe du package `api`](./uml/class-api.svg){width=100% height=75%}

##### La classe `DatabaseConnection`

Cette classe représente la connexion à la base de données. Il s'agit d'une
classe singleton, c'est-à-dire qu'il y a qu'une instance dans tous le projet.

##### Les classes `Model`

Les instances des classes héritant de `Model` représentent les objets métiers.
Elles offrent une couche d'abstraction aux données stockée en base.

##### Les classes `Dao`

Les classes héritant de `Dao` permettent d'avoir accès aux données de la base
en manipulant des objets métiers. Elles offrent une couche d'abstraction aux
requêtes SQL.

##### Les classes `Service`

Les classe du package `serivces` utilisent les `Dao` ainsi que les `Model` pour
gérer la logique métier.

- La classe `Authentification` permet de gérer la connexion avec identifiant,
  la connexion avec token, l'inscription et la mise à jour de profil
- La classe `Crafting` permet de gérer l'établi et l'inventaire des joueurs.

#### Package UI

Le package `ui` représente toute la logique d'interface homme-machine.

![Diagramme du package `ui`](./uml/package-ui.svg)

![Diagramme de classe du package `ui`](./uml/class-ui.svg){width=100% height=70%}

##### Le package `viewmodel`

Les classes dans `viewmodel` représentent la logique métier côté client.
Seules les infrmations nécéssaires au client et à l'affichage sont présentes.

##### Le package `repository`

Les classes du package `repository` permettent de communiquer avec le serveur
par des requêtes HTTP. Les `repository` renvoient des `ViewModel`.

##### Le package `view`

Le package `view` contient toutes les classes responsables de l'affichage, il
contient uniquement des fichiers `.vue`.

###### Le package `page`

Le packge `page` contient les pages du jeu. Chaque route du projet mène à une
page différente.

##### Le package `component`

La package `component` contient les composants d'affichage réutilisables. Un
composant peut contenir d'autre composant.

### Représentation logique de la base de données

![Représentation logique base de données](./uml/database.svg)

#### La relation `Crafter`

La relation `Crafter` représente l'ensemble des utilisateurs enregistrés du jeu.

- La colonne `id` est obligatoire et permet d'identifier l'utilisateur dans la
  base de données.
- La colonne `token` est unique. Elle permet de connecter l'utilisateur.
- La colonne `auth_at` représente l'heure et la date de la dernière connexion
  de l'utilisateur. Un utilisateur ne peut pas se connecter avec un token si
  sa dernière connexion remonte à trop longtemps. Cette colonne ne doit pas être
  considérée si la colonne `token` est vide.
- La colonne `nickname` est obligatoire et représente le pseudo de
  l'utilisateur. Il doit être unique.
- La colonne `password` est obligatoire et représente le mot de passe hashé de
  l'utilisateur.

#### La relation `Resource`

La relation `Resource` représente l'ensemble des ressources du jeu :

- les ressources de base : Air, Eau, Feu et Terre
- les combinaisons de base : Vent, Vapeur, Lave, etc.
- les combinaisons réalisées par les joueurs

Les colonnes :

- La colonne `id` est unique et obligatoire. Elle permet d'identifier la
  ressource
- La colonne `name` est unique et obligatoire. Elle représente le nom de la
  ressource.
- La colonne `emoji` est obligatoire. Elle représente l'émoji de la ressource
- La colonne `crafter_id` fait référence au premier joueur qui à réalisé cette
  ressource. Si cette colonne est `NULL`, c'est qu'il s'agit d'une ressource ou
  une combinaison de base.

#### La relation `Combinaison`

Chaque ressource peut être obtenue par différentes combinaisons de
ressource. La relation `Combinaison` permet de stocker les différentes
combinaisons possibles pour obtenir une ressource. Une ressource à découvrir
peut donc apparaître plusieurs fois dans la relation avec différentes
combinaisons.

Si une ressource n'apparaît pas dans la relation `Combinaison` en tant que
ressource résultante (`result_id`), cela signifie qu'il s'agit d'une ressource
de base.

- Les colonnes `ressource1_id` et `ressource2_id` sont obligatoires et forment 
  la clé primaire de la relation. Elle permet d'identifier une combinaison
  possible. Elles font référence à deux ressources (pouvant être identidiques).
- La colonne `result_id` est obligatoire. Elle fait référence à la ressource
  résultante de la combinaison des deux ressources `ressource1_id` et
  `ressource2_id`. 

#### La relation `Advancement`

Lorsqu'un joueur découvre ou réalise une nouvelle ressource, ses progressions
sont ajoutées à la relation `Advancement`. Il y a un tuple pour chaque joueur
et chaque ressource qu'il a découvert ou réalisé.

- La colonne `id` est obligatoire et unique. Elle permet d'identifier la
  progression.
- La colonne `crafter_id` est obligatoire. Elle fait référence au joueur qui
  a découvert ou réaliser la ressource.
- La colonne `resource_id` est obligatoire. Elle fait référence à la ressource
  que le joueur à découvert ou réalisé.
- La colonne `discovered_at` est obligatoire. Elle représente l'heure et la date
  à laquelle le joueur à découvert la ressource.
- La colonne `save` représente les sauvegardes dans lesquelle la ressource en
  question du joueur est débloquée. Il s'agit d'un bit monté tel chaque bits
  indique si la ressource est enregistré dans la sauvegarde correspondante. Par
  exemple pour une valeur save à 6, la ressource est enregistré dans la
  sauvegarde 2 et 3, telle que :

  | save 8 | save 7 | save 6 | save 5 | save 4 | save 3 | save 2 | save 1 |
  | :----: | :----: | :----: | :----: | :----: | :----: | :----: | :----: |
  |    `0` |    `0` |    `0` |    `0` |    `0` |    `1` |    `1` |    `0` |
  
  Cette dénormalisation permet de diminuer la redondance des tuples pour chaque
  sauvegarde du joueur.
