import os
import requests
from django.db import connection
from rest_framework.authentication import BaseAuthentication
from rest_framework.exceptions import AuthenticationFailed
from rest_framework.permissions import BasePermission, SAFE_METHODS


class SupabaseUser:
    is_authenticated = True

    def __init__(self, user_id, email, role):
        self.id = user_id
        self.email = email
        self.role = role


class SupabaseAuthentication(BaseAuthentication):
    """Checks the Bearer token with Supabase, then reads the role from public.profiles."""

    def authenticate(self, request):
        header = request.headers.get('Authorization', '')
        if not header.startswith('Bearer '):
            return None
        token = header[7:].strip()

        try:
            r = requests.get(
                f"{os.getenv('SUPABASE_URL')}/auth/v1/user",
                headers={'Authorization': f'Bearer {token}',
                         'apikey': os.getenv('SUPABASE_ANON_KEY')},
                timeout=10,
            )
        except requests.RequestException:
            raise AuthenticationFailed('Could not reach the auth service.')
        if r.status_code != 200:
            raise AuthenticationFailed('Invalid or expired token.')
        data = r.json()

        with connection.cursor() as cur:
            cur.execute('select role from public.profiles where id = %s', [data['id']])
            row = cur.fetchone()
        role = row[0] if row else 'teacher'

        return (SupabaseUser(data['id'], data.get('email'), role), token)

    def authenticate_header(self, request):
        return 'Bearer'


class IsAdminOrReadOnlyForTeachers(BasePermission):
    """Admin: everything. Teacher: read only."""

    def has_permission(self, request, view):
        user = request.user
        if not getattr(user, 'is_authenticated', False) or not hasattr(user, 'role'):
            return False  # no token -> 401
        if user.role == 'admin':
            return True
        return user.role == 'teacher' and request.method in SAFE_METHODS  # else 403