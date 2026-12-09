import secrets
from uuid import uuid4

from flask import Blueprint, current_app, jsonify, request, session
from sqlalchemy.exc import IntegrityError, SQLAlchemyError

from auth import (
    hash_password,
    is_valid_email,
    is_valid_password,
    login_required,
    normalize_email,
    verify_password
)
from models import Material, User, db


auth_bp = Blueprint("auth", __name__, url_prefix="/api/auth")


@auth_bp.post("/register")
def register():
    return create_account("student")


@auth_bp.post("/register/teacher")
def register_teacher():
    return create_account("teacher")


def create_account(role):
    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({"error": "A JSON request body is required."}), 400

    email = data.get("email")
    password = data.get("password")
    display_name = data.get("displayName", "")
    requested_role = data.get("role")

    if not isinstance(email, str) or not email.strip():
        return jsonify({"error": "Email is required."}), 400

    email = normalize_email(email)

    if not is_valid_email(email):
        return jsonify({"error": "Enter a valid email address."}), 400

    if not isinstance(password, str) or not password:
        return jsonify({"error": "Password is required."}), 400

    if not is_valid_password(password):
        return jsonify({
            "error": "Password must be between 8 and 128 characters."
        }), 400

    if not isinstance(display_name, str) or len(display_name.strip()) > 120:
        return jsonify({"error": "Display name must be 120 characters or fewer."}), 400

    if requested_role is not None and requested_role != role:
        return jsonify({
            "error": "The requested account type does not match this signup flow."
        }), 403

    if role == "teacher":
        configured_code = current_app.config.get("TEACHER_SIGNUP_CODE", "")
        signup_code = data.get("teacherSignupCode")

        if not isinstance(configured_code, str) or len(configured_code) < 32:
            return jsonify({
                "error": "Teacher signup is not configured. Contact an administrator."
            }), 503

        if (
            not isinstance(signup_code, str)
            or len(signup_code) > 256
            or not secrets.compare_digest(
                signup_code.encode("utf-8"),
                configured_code.encode("utf-8")
            )
        ):
            return jsonify({"error": "A valid teacher invitation code is required."}), 403

    if User.query.filter_by(email=email).first():
        return jsonify({"error": "An account with this email already exists."}), 409

    user = User(
        id=str(uuid4()),
        email=email,
        display_name=display_name.strip() or None,
        password_hash=hash_password(password),
        role=role
    )

    try:
        db.session.add(user)
        db.session.flush()

        if role == "student":
            Material.query.filter_by(
                owner_id="student01",
                owner_role="student"
            ).update(
                {"owner_id": user.id},
                synchronize_session=False
            )

        db.session.commit()

    except IntegrityError:
        db.session.rollback()
        return jsonify({"error": "An account with this email already exists."}), 409

    except SQLAlchemyError:
        db.session.rollback()
        current_app.logger.exception("%s registration failed", role.title())
        return jsonify({"error": "Unable to create the account."}), 500

    session.clear()
    session.permanent = True
    session["user_id"] = user.id

    return jsonify({"user": user.to_dict()}), 201


@auth_bp.post("/login")
def login():

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({"error": "A JSON request body is required."}), 400

    email = data.get("email")
    password = data.get("password")
    requested_role = data.get("role")

    if not isinstance(email, str) or not email.strip():
        return jsonify({"error": "Email is required."}), 400

    email = normalize_email(email)

    if not is_valid_email(email):
        return jsonify({"error": "Enter a valid email address."}), 400

    if not isinstance(password, str) or not password:
        return jsonify({"error": "Password is required."}), 400

    if len(password) > 128:
        return jsonify({"error": "Invalid email or password."}), 401

    if requested_role is not None and (
        not isinstance(requested_role, str)
        or requested_role not in {"student", "teacher"}
    ):
        return jsonify({"error": "Choose a valid account type."}), 400

    user = User.query.filter_by(email=email).first()

    if not verify_password(user, password):
        return jsonify({"error": "Invalid email or password."}), 401

    if requested_role is not None and user.role != requested_role:
        return jsonify({"error": "Invalid email or password."}), 401

    session.clear()
    session.permanent = True
    session["user_id"] = user.id

    return jsonify({"user": user.to_dict()})


@auth_bp.get("/me")
@login_required
def get_current_user():
    from auth import current_user

    return jsonify({"user": current_user().to_dict()})


@auth_bp.post("/logout")
def logout():
    session.clear()
    return jsonify({"success": True})
