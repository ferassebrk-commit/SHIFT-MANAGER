![Shift Manager — Python · Django · SQLite](readme-cover.svg)

# Shift Manager

Un chef de partie peut travailler en cuisine sans avoir le droit de publier le planning. Shift Manager distingue donc le **département**, le **poste** et les **droits du compte**.

> **Périmètre de ce dépôt** — Le code Django couvre les comptes, les départements et les fiches du personnel. La capture illustre la version présentée dans le portfolio. Les écrans de planning et de congés ne figurent pas dans cette branche.

![Aperçu du planning hebdomadaire présenté dans le portfolio](readme-preview.png)

## Du compte à la fiche du personnel

| Module | Responsabilité |
| --- | --- |
| [accounts](backend/accounts) | Connexion, déconnexion et accès selon le rôle |
| [departments](backend/departments) | Organisation des services du restaurant |
| [employees](backend/employees) | Un compte par fiche, matricule unique et statut du salarié |

## Lancer le backend

Avec Python 3.12 ou plus récent, créer et activer un environnement virtuel. Depuis la racine, dans une copie de développement avec une base SQLite de test, exécuter

```sh
cd backend
python -m pip install "Django>=6.1,<6.2"
python manage.py check
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

Ouvrir [l’administration](http://127.0.0.1:8000/admin/) pour créer un département, puis un compte et sa fiche. Tester ensuite [la connexion](http://127.0.0.1:8000/accounts/login/) avec le compte créé.

## Règle de planning prévue

Une coupure de 11 h à 15 h puis de 19 h à minuit représente deux périodes de travail, mais une seule case **C** dans la semaine. Le cahier des charges détaille les autres codes, les congés et les règles de publication.

---

[Consulter le document de départ · CAHIER-DES-CHARGES.md](CAHIER-DES-CHARGES.md)
