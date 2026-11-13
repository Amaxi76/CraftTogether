---
title: "Projet de Techno Web 2"
subtitle: "Little Alchimy"
author: ["\\small LE BLAIS Tom", LESTERLIN Maximilien, GOUZOU--HELLOT Morgan]
date: "\\today"
lang: "fr"
titlepage-rule-color: "e42618"
numbersections: true
---

## Spécifications

### Spécifications fonctionnelles

Le site devra proposer les fonctionnalités suivantes :

- Un utilisateur peut se connecter en tant que :
  - simple visiteur
  - utilisateur déjà enregistré
  - administrateur
- Un utilisateur peut s'enregistrer pour sauvegarder sa progression dès qu'il
  découvre de nouvelles recettes.
- Un utilisateur peut ajouter une ressource dans le bac à sable
- Un utilisateur peut sélectionner des ressources pour :
  - les déplacer au sein du bac à sable
  - les retirer ressource du bac à sable
- Un utilisateur peut combiner deux ressources :
  - si la recette est déjà enregistrée dans la base de données, la ressource
    resultante est débloquée et sauvegarder dans la progression de l'utilisateur
  - si la recette n'est pas enregistrée dans la base, l'utilisateur doit
    renseigner une nouvelle ressource avec un émoji pour l'enregistrer comme
    nouvelle recette et mettre à jour sa progression dans la base de données
  Un utilisateur ne peut pas créer de nouvelle recette avec une recette qu'il a
  déjà créer
- Un utilisateur peut consulter et rechercher parmis ses ressources débloquées
- Un administrateur peut ajouter une nouvelle recette
- Un administrateur peut mettre à jour une recette existante
- Un administrateur peut supprimer une recette existante

### Spécifications d'interface

maquettes figma

### spécifications opérationnelles

- Sécurité MDP sel HASH
- gestion des erreurs
- ergonomie
- fiabilité
- persistance

### spécifications des rôles des acteurs/utilisateurs

 Nam malesuada neque nunc, eu sollicitudin risus tempus in. Maecenas vel sapien in augue porta tincidunt a sit amet elit. Nulla eget ante ante. Curabitur id accumsan leo, ac volutpat lacus. Proin pellentesque neque turpis, a posuere felis egestas sit amet. Donec interdum velit id orci auctor, nec porta magna molestie. Proin dui velit, ornare consectetur lorem in, vulputate viverra metus. Suspendisse potenti. Nullam ut massa vel nunc accumsan consectetur sit amet at augue. Proin congue mi ac nibh condimentum ornare. Sed scelerisque purus ut augue scelerisque viverra. Sed consectetur velit sit amet metus accumsan, sollicitudin efficitur enim egestas. Suspendisse risus quam, gravida mollis mi at, congue condimentum nisl. Sed aliquet volutpat quam ac dignissim.

## Conception

Nam malesuada neque nunc, eu sollicitudin risus tempus in. Maecenas vel sapien in augue porta tincidunt a sit amet elit. Nulla eget ante ante. 

### diagrammes de séquence pour les fonctionnalités les plus importante

![diagramme de séquence de alice et bob](./uml/sequence.svg)

### diagramme de navigation

![diagramme de navigation](./uml/navigation.svg)

### diagramme(s) de classes, packages

![diagramme de classe](./uml/class.svg)

### représentation logique de la base de données

![représentation logique base de données](./uml/database.svg)
