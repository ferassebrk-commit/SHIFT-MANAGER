
from django.urls import path
from . import views

urlpatterns = [
    # Authentication
    path("login/", views.login_view, name="login"),
    path("logout/", views.logout_view, name="logout"),

    # Temporary permission tests
    path(
        "test-manager/",
        views.test_manager_access,
        name="test_manager_access"
    ),
    path(
        "test-employee/",
        views.test_employee_access,
        name="test_employee_access"
    ),
    path(
    "employee/profile/",
    views.employee_profile,
    name="employee_profile"
),
]
