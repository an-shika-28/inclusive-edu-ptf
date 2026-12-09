import re
from functools import wraps

from flask import g, jsonify, session
from werkzeug.security import check_password_hash, generate_password_hash

from models import User, db


EMAIL_PATTERN = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
MIN_PASSWORD_LENGTH = 8
MAX_PASSWORD_LENGTH = 128


def normalize_email(email):
    return email.strip().lower()


def is_valid_email(email):
    return (
        isinstance(email, str)
        and len(email) <= 254
        and EMAIL_PATTERN.fullmatch(email) is not None
    )


def is_valid_password(password):
    return (
        isinstance(password, str)
        and MIN_PASSWORD_LENGTH <= len(password) <= MAX_PASSWORD_LENGTH
        and bool(password.strip())
    )


def hash_password(password):
    return generate_password_hash(password, method="scrypt")


def current_user():
    return getattr(g, "authenticated_user", None)


def login_required(view):

    @wraps(view)
    def wrapped(*args, **kwargs):
        user_id = session.get("user_id")

        if not user_id:
            return jsonify({"error": "Authentication required."}), 401

        user = db.session.get(User, user_id)

        if user is None:
            session.clear()
            return jsonify({"error": "Session is invalid or expired."}), 401

        g.authenticated_user = user
        return view(*args, **kwargs)

    return wrapped


def can_access_material(user, material):
    return (
        material.owner_id == user.id
        or material.visibility == "shared"
    )


def verify_password(user, password):
    if user is None:
        check_password_hash(
            _DUMMY_PASSWORD_HASH,
            password
        )
        return False

    return check_password_hash(user.password_hash, password)


_DUMMY_PASSWORD_HASH = generate_password_hash(
    "not-a-valid-user-password",
    method="scrypt"
)
