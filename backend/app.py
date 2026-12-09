import os

import click
from flask import Flask, jsonify, request
from flask_cors import CORS
from sqlalchemy.exc import IntegrityError, SQLAlchemyError

from auth import hash_password, is_valid_email, is_valid_password, normalize_email
from routes.accessibility import accessibility_bp
from routes.auth import auth_bp
from routes.transcription import transcription_bp

from config import Config, BASE_DIR
from models import db, Material, User
from routes.materials import materials_bp


def create_app(test_config=None):

    app = Flask(__name__)
    app.config.from_object(Config)
    if test_config:
        app.config.update(test_config)

    default_origins = ",".join(
        f"http://{host}:{port}"
        for port in (3000, 3001, 5173, 5174)
        for host in ("localhost", "127.0.0.1")
    )
    origins = [
        origin.strip()
        for origin in os.getenv(
            "FRONTEND_ORIGINS",
            default_origins
        ).split(",")
        if origin.strip()
    ]
    CORS(
        app,
        resources={r"/api/*": {"origins": origins}},
        supports_credentials=True
    )

    @app.before_request
    def validate_api_origin():
        if (
            request.path.startswith("/api/")
            and request.method in {"POST", "PUT", "PATCH", "DELETE"}
        ):
            origin = request.headers.get("Origin")
            if origin and origin not in origins:
                return jsonify({"error": "Request origin is not allowed."}), 403

    if not os.getenv("SECRET_KEY") and not (
        test_config and test_config.get("SECRET_KEY")
    ):
        app.logger.warning(
            "SECRET_KEY is unset; using a temporary session key. "
            "Set a persistent SECRET_KEY before deployment."
        )

    (BASE_DIR / "instance").mkdir(exist_ok=True)

    app.config["UPLOAD_FOLDER"].mkdir(exist_ok=True)

    db.init_app(app)

    app.register_blueprint(auth_bp)
    app.register_blueprint(materials_bp)
    app.register_blueprint(accessibility_bp)
    app.register_blueprint(transcription_bp)

    with app.app_context():
        db.create_all()

    @app.cli.command("create-teacher")
    def create_teacher():
        """Create a teacher account from the terminal."""
        email = normalize_email(click.prompt("Teacher email"))
        if not is_valid_email(email):
            raise click.BadParameter("Enter a valid email address.")

        password = click.prompt(
            "Password",
            hide_input=True,
            confirmation_prompt=True
        )
        if not is_valid_password(password):
            raise click.BadParameter(
                "Password must be between 8 and 128 characters."
            )

        if User.query.filter_by(email=email).first():
            raise click.ClickException("An account with this email already exists.")

        user = User(
            email=email,
            password_hash=hash_password(password),
            role="teacher"
        )
        db.session.add(user)

        try:
            db.session.flush()
            Material.query.filter_by(
                owner_id="teacher01",
                owner_role="teacher"
            ).update(
                {"owner_id": user.id},
                synchronize_session=False
            )
            db.session.commit()
        except IntegrityError as error:
            db.session.rollback()
            raise click.ClickException(
                "An account with this email already exists."
            ) from error
        except SQLAlchemyError as error:
            db.session.rollback()
            app.logger.exception("Teacher account creation failed")
            raise click.ClickException(
                "Unable to create the teacher account."
            ) from error

        click.echo(f"Teacher account created for {email}.")

    @app.route("/")
    def home():

        return jsonify({
            "message": "InclusiveEdu Backend",
            "status": "running"
        })

    @app.route("/api/health")
    def health():

        return jsonify({
            "status": "healthy"
        })

    @app.errorhandler(413)
    def file_too_large(error):

        return jsonify({
            "error": "File exceeds the 50 MB upload limit."
        }), 413

    return app


app = create_app()


if __name__ == "__main__":

    app.run(
        host="127.0.0.1",
        port=int(os.getenv("PORT", "5000")),
        debug=True
    )