# Prix

- `categories.json` : prix de base par catégorie (valeur de secours).
- `articles.json` : **un prix par article** (clé = id de l'article). C'est ce fichier qu'on modifie pour changer un prix.
- `techniques.json` : suppléments des techniques (Bleach Art, Broderie, Sublimation).
- `options.json` : devise et suppléments d'options (impression d'image).
- `calcul.js` : fonction `calculerPrix({ article, techniqueId, avecImage })`.

> Les prix actuels sont des **estimations provisoires** : à remplacer par les vrais tarifs NOMAD.
