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
  * simple visiteur
  * utilisateur déjà enregistré
  * administrateur
- Un utilisateur peut s'enregistrer pour sauvegarder sa progression dès qu'il
  découvre de nouvelles recettes.
- Un utilisateur peut ajouter une ressource dans le bac à sable
- Un utilisateur peut sélectionner des ressources pour :
  * les déplacer au sein du bac à sable 
  * les retirer ressource du bac à sable
- Un utilisateur peut combiner deux ressources :
  * si la recette est déjà enregistrée dans la base de données, la ressource
    resultante est débloquée et sauvegarder dans la progression de l'utilisateur
  * si la recette n'est pas enregistrée dans la base, l'utilisateur doit
    renseigner une nouvelle ressource avec un émoji pour l'enregistrer comme
    nouvelle recette et mettre à jour sa progression dans la base de données
- Un utilisateur peut consulter et rechercher parmis ses ressources débloquées
- Un administrateur peut ajouter un nouvelle recette
- Un administrateur peut mettre à jour une recette existante
- Un administrateur peut supprimer une recette existante

### Spécifications d'interface

 Ut aliquet massa ut nunc laoreet, eu ultricies est tincidunt. Duis in felis et tellus eleifend ullamcorper id et metus. Sed eu eros volutpat, aliquam mi eget, auctor neque. Aliquam non ex nunc. Aliquam in pulvinar nulla. Mauris enim dui, suscipit ut nibh a, ultricies iaculis lectus. Proin consequat nisl vel mattis efficitur. Vivamus cursus, nibh vel egestas posuere, neque quam maximus ante, at fringilla lacus nulla id justo. Morbi vel sodales dui. Proin pulvinar sollicitudin ligula ut ultrices. Duis scelerisque elit in massa faucibus laoreet. Vivamus vulputate, mauris a maximus placerat, massa eros accumsan purus, sed pharetra magna diam vel turpis. Vestibulum a augue vel enim porttitor ullamcorper a at nibh. Mauris vitae congue eros, sit amet convallis sapien. Mauris sodales mattis maximus. Nullam eu eleifend diam. 

### spécifications opérationnelles

Nulla egestas feugiat leo, sit amet suscipit enim ultrices non. Lorem ipsum dolor sit amet, consectetur adipiscing elit. Duis felis dolor, pulvinar et tincidunt et, tempor at est. Etiam sit amet purus elit. Nam facilisis tincidunt aliquet. Aliquam erat volutpat. Mauris at est nec mauris pharetra finibus. Vivamus dignissim ut ipsum non aliquam. Quisque erat diam, commodo sit amet efficitur a, finibus ut ligula. Duis sit amet felis rutrum, consequat massa auctor, tincidunt eros. Ut facilisis orci sed quam volutpat, ac scelerisque dui volutpat. Maecenas imperdiet, magna ut sodales vehicula, purus lacus ornare mi, non mattis enim dui sit amet tortor. Maecenas ullamcorper eleifend pretium. 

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
