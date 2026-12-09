
from django.shortcuts import render, redirect
from django.views.decorators.csrf import ensure_csrf_cookie
from django.contrib.auth import login, logout
from django.contrib.auth.forms import AuthenticationForm
from django.contrib import messages
from django.views.decorators.http import require_POST

from .decorators import role_required


def redirect_by_role(user):

    if user.is_superuser or user.role in ["admin", "manager"]:
        return redirect("test_manager_access")

    return redirect("test_employee_access")

@ensure_csrf_cookie
def login_view(request):

    if request.user.is_authenticated:
        return redirect_by_role(request.user)

    form = AuthenticationForm(request, data=request.POST or None)

    if request.method == "POST":

        if form.is_valid():

            user = form.get_user()

            login(request, user)

            return redirect_by_role(user)

        messages.error(request, "Invalid username or password.")

    return render(request, "accounts/login.html", {
        "form": form
    })


@require_POST
def logout_view(request):

    logout(request)

    messages.success(request, "You have been logged out successfully.")

    return redirect("login")


@role_required("admin", "manager")
def test_manager_access(request):
    return render(request, "accounts/dashboard.html")

@role_required("employee")
def test_employee_access(request):
    return render(request, "accounts/employee_dashboard.html")


@role_required("employee")
def employee_profile(request):

    employee = request.user.employee

    return render(request, "accounts/employee_profile.html", {
        "employee": employee
    })