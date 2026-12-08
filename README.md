# SHIFT MANAGER
## Restaurant Staff Planning System

### 1. Présentation du projet

SHIFT MANAGER est une application Web destinée à la gestion du personnel et à l'organisation des plannings hebdomadaires d'un seul restaurant.

L'objectif est de faciliter le travail du Directeur et des Managers, améliorer l'organisation des horaires et simplifier la gestion des congés et des absences.

### 2. Technologies

- Backend : Python / Django
- Frontend : HTML, CSS, JavaScript, Bootstrap
- Database : MySQL (SQLite pendant le développement initial)
- ORM : Django ORM
- Interface : Responsive Web Design

### 3. Utilisateurs et rôles

L'application possède quatre rôles :

**Admin**
- Gestion globale de l'application.
- Gestion des comptes et des permissions.

**Director**
- Gestion des employés.
- Création et modification des plannings.
- Publication des plannings.
- Acceptation ou refus des demandes de congé.
- Gestion des absences.

**Manager**
- Consultation des plannings.
- Suivi de l'organisation du personnel selon ses permissions.

**Employee**
- Consultation de son propre planning.
- Envoi des demandes de congé.
- Consultation du statut de ses demandes.

### 4. Organisation du personnel

Trois notions différentes :

**Department :** département de travail.
- Cuisine
- Service
- Management

**Position :** métier de l'employé.
- Chef de cuisine
- Sous-chef
- Chef de partie
- Commis de cuisine
- Plongeur
- Chef de rang
- Commis de rang
- Manager
- Directeur

**Role :** permissions dans l'application.
- Admin
- Director
- Manager
- Employee

Exemple :
- Department : Cuisine
- Position : Chef de partie
- Role : Employee

### 5. Gestion des plannings

Le planning est organisé par semaine, du lundi au dimanche.

Chaque employé possède un seul code de shift par jour.

Les codes utilisés :

**M — Matin**
- Début : 09:00
- Fin : 17:00

**S — Soir**
- Début : 17:00
- Fin : 01:00 (lendemain)

**C — Coupure**
- Première période : 11:00 – 15:00
- Deuxième période : 19:00 – 00:00

**OFF — Repos**
- Journée de repos.

**CP — Congé payé**
- Journée de congé.

Un employé peut avoir M, S, C, OFF ou CP selon le jour.

Le code C représente deux périodes de travail distinctes, mais un seul code dans le planning.

Les horaires doivent être configurables si les besoins du restaurant changent.

### 6. Interface utilisateur — UI/UX

Style souhaité : moderne, professionnel, simple et responsive.

La page principale Planning doit afficher :

- Les employés dans les lignes.
- Les jours de la semaine dans les colonnes.
- Les employés regroupés par département.
- Le code M, S, C, OFF ou CP dans chaque cellule.
- Des couleurs différentes pour chaque type de shift.
- Un filtre par département.
- Un sélecteur de semaine.
- Un bouton Publish Planning.

Le Directeur peut cliquer sur une cellule pour modifier le shift à travers une petite fenêtre Modal.

Sur mobile, le planning doit être présenté sous forme de cartes pour éviter un tableau trop large.

### 7. Gestion des congés

- L'employé peut envoyer une demande de congé.
- Il indique la date de début et la date de fin.
- Il ajoute une raison.
- Le Directeur accepte ou refuse.
- L'employé peut consulter le statut de sa demande.

Statuts :
- Pending
- Approved
- Rejected

### 8. Gestion des absences

Le Directeur peut enregistrer une absence.

Types :
- Absence normale.
- Absence maladie avec certificat médical.
- Absence journée complète.
- Absence demi-journée.

Pour une absence maladie, la période peut avoir une date de début et une date de fin inconnue si l'employé n'a pas encore précisé sa date de retour.

Le certificat médical peut être ajouté comme fichier.

### 9. Database — Models envisagés

Models principaux :

1. Department
   - id
   - name
   - description

2. Position
   - id
   - name
   - department (ForeignKey)
   - description

3. Employee
   - id
   - nom
   - prenom
   - email
   - phone
   - department / position
   - role
   - is_active

4. Planning
   - id
   - start_date
   - end_date
   - status
   - created_at

5. Shift
   - id
   - employee (ForeignKey)
   - planning (ForeignKey)
   - date
   - shift_type (M, S, C, OFF, CP)

6. LeaveRequest
   - id
   - employee (ForeignKey)
   - start_date
   - end_date
   - reason
   - status
   - reviewed_by
   - created_at

7. Absence
   - id
   - employee (ForeignKey)
   - start_date
   - end_date (nullable)
   - absence_type
   - day_period
   - certificate
   - reason

### 10. Règles importantes

- Un seul restaurant.
- Un employé ne peut avoir qu'un seul code de shift par jour.
- Le shift S termine le lendemain à 01:00.
- Le shift C comporte deux périodes.
- Le planning est hebdomadaire.
- Les employés consultent uniquement leurs propres plannings.
- Les demandes de congé nécessitent une validation du Directeur.
- Éviter les suppressions qui risquent de détruire l'historique.
- Préserver les données historiques des plannings.

### 11. Méthode de développement

Développer progressivement, étape par étape.

PHASE 1 — Analyse du projet et architecture.

PHASE 2 — Database & Django ORM.
- Department
- Position
- Employee
- Relations ForeignKey
- Migrations
- Django Admin

PHASE 3 — Authentication & Authorization.
- Login / Logout
- Gestion des rôles
- Permissions

PHASE 4 — Employee Management.
- CRUD employés
- Départements
- Postes

PHASE 5 — Weekly Planning.
- Création du planning
- Affectation des shifts
- Modification des horaires
- Publication

PHASE 6 — Leave & Absence Management.
- Demandes de congé
- Validation
- Absences
- Certificats médicaux

PHASE 7 — Dashboard & UI/UX.
- Statistiques
- Planning responsive
- Interface Manager et Employee

PHASE 8 — Tests et déploiement.

### 12. Instructions pour ChatGPT

Lorsque nous continuons ce projet :

- Expliquer en français et en Darija marocaine.
- Avancer étape par étape.
- Ne pas donner trop de code d'un seul coup.
- Expliquer les Models et les relations avant de coder.
- Laisser l'utilisateur essayer de coder lui-même.
- Corriger ses erreurs ligne par ligne.
- Donner des exercices pratiques.
- Ne pas passer à l'étape suivante avant de comprendre la précédente.
- Éviter les Models et les fonctionnalités inutiles.
- Garder la logique métier du restaurant comme référence.

OBJECTIF FINAL :
Créer une application professionnelle, simple et efficace permettant au Directeur de gérer les employés, organiser les shifts hebdomadaires et contrôler les congés et les absences du restaurant.
