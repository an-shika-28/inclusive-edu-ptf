from flask import Flask, jsonify
from flask_cors import CORS

from routes.accessibility import accessibility_bp
from routes.transcription import transcription_bp

from config import Config, BASE_DIR
from models import db
from routes.materials import materials_bp


def create_app():

    app = Flask(__name__)
    CORS(app)

    app.config.from_object(Config)

    CORS(app, origins=[
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost:3001",
    "http://127.0.0.1:3001",
    "http://localhost:5173",
    "http://127.0.0.1:5173"
    ])
    
    (BASE_DIR / "instance").mkdir(exist_ok=True)

    app.config["UPLOAD_FOLDER"].mkdir(exist_ok=True)

    db.init_app(app)

    app.register_blueprint(materials_bp)
    app.register_blueprint(accessibility_bp)
    app.register_blueprint(transcription_bp)

    with app.app_context():
        db.create_all()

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
        port=5000,
        debug=True
    )