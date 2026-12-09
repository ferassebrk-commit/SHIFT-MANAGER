
from django.db import models
from django.conf import settings
from departments.models import Department
from django.core.exceptions import ValidationError
from django.utils import timezone


class Employee(models.Model):

    class Status(models.TextChoices):
        ACTIVE = "active", "Active"
        INACTIVE = "inactive", "Inactive"
        SUSPENDED = "suspended", "Suspended"

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="employee"
    )

    employee_id = models.CharField(
        max_length=20,
        unique=True
    )

    department = models.ForeignKey(
        Department,
        on_delete=models.PROTECT,
        related_name="employees"
    )

    position = models.CharField(max_length=100)

    phone = models.CharField(max_length=20)

    hire_date = models.DateField()

    salary = models.DecimalField(
        max_digits=10,
        decimal_places=2
    )

    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.ACTIVE
    )

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["employee_id"]
        constraints = [
            models.CheckConstraint(
                condition=models.Q(salary__gte=0),
                name="employee_salary_non_negative"
                )
            ]

    def __str__(self):
        return f"{self.employee_id} - {self.user.get_full_name()}"

    def clean(self):
        super().clean()

        if self.hire_date and self.hire_date > timezone.localdate():
            raise ValidationError({
                "hire_date": "Hire date cannot be in the future."
            })

        if self.salary is not None and self.salary < 0:
            raise ValidationError({
                "salary": "Salary cannot be negative."
            })

        if self.phone and not self.phone.strip():
            raise ValidationError({
                "phone": "Phone number cannot be empty."
            })
