from django.db import models

# Create your models here.

class Employees(models.Model):
    X = ('Manager', 'Manager',
         'Employee', 'Employee',
         'Directeur', 'Directeur')

    nom = models.CharField(max_length=50)
    prenom = models.CharField(max_length=50)
    post = models.CharField(max_length=100, choices=X))
    