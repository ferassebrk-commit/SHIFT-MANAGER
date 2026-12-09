from django.contrib import admin
from .models import Employee


@admin.register(Employee)
class EmployeeAdmin(admin.ModelAdmin):

    list_display = (
        'employee_id',
        'user',
        'department',
        'position',
        'phone',
        'hire_date',
        'salary',
        'status',
    )

    list_filter = (
        'status',
        'department',
        'hire_date',
    )

    search_fields = (
        'employee_id',
        'user__username',
        'user__first_name',
        'user__last_name',
        'phone',
    )

    ordering = (
        'employee_id',
    )

    readonly_fields = (
        'created_at',
        'updated_at',
    )