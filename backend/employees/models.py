from django.db import models
from django.conf import settings
# Create your models here.

    
class Department(models.Model):
    DEPARTMENTS = [
        ('cuisine', 'Cuisine'),
        ('service', 'Service'),
        ('management', 'Management'),
    ]
    name = models.CharField(max_length=100 , choices= DEPARTMENTS)

    def __str__(self):
        return self.name
    

class Position(models.Model):

    POSITIONS = [
        ('chef_cuisine', 'Chef de cuisine'),
        ('sous_chef', 'Sous-chef'),
        ('chef_partie', 'Chef de partie'),
        ('commis_cuisine', 'Commis de cuisine'),
        ('plongeur', 'Plongeur'),
        ('chef_rang', 'Chef de rang'),
        ('commis_rang', 'Commis de rang'),
        ('manager', 'Manager'),
        ('directeur', 'Directeur'),
    ]

    name = models.CharField(max_length=100, choices=POSITIONS)

    department = models.ForeignKey(
        Department,
        on_delete = models.PROTECT,
        related_name = 'positions'
    )
    descriptions = models.TextField(blank = True)
    def __str__(self):
        return f"{self.name} - {self.department.name}"


class Employee(models.Model):

    nom = models.CharField(max_length=50)
    prenom = models.CharField(max_length=50)
    email = models.EmailField(unique=True)
    phone = models.CharField(max_length=20)
    is_active = models.BooleanField(default=True)


    position = models.ForeignKey(
        Position, 
        on_delete = models.PROTECT,
        related_name = 'employees'

    )
    user = models.OneToOneField(
    settings.AUTH_USER_MODEL,
    on_delete=models.SET_NULL,
    null=True,
    blank=True,
    related_name='employee'
)
    