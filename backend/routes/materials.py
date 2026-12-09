from flask import (
    Blueprint,
    request,
    jsonify,
    current_app,
    send_from_directory
)

from werkzeug.utils import secure_filename
from pathlib import Path
from uuid import uuid4

from auth import can_access_material, current_user, login_required
from models import db, Material

materials_bp = Blueprint(
    "materials",
    __name__,
    url_prefix="/api/materials"
)


FILE_TYPES = {
    "pdf": "pdf",
    "txt": "text",
    "png": "image",
    "jpg": "image",
    "jpeg": "image",
    "webp": "image",
    "mp3": "audio",
    "wav": "audio",
    "mp4": "video",
    "webm": "video"
}


MIME_TYPES = {
    "pdf": "application/pdf",
    "txt": "text/plain",
    "png": "image/png",
    "jpg": "image/jpeg",
    "jpeg": "image/jpeg",
    "webp": "image/webp",
    "mp3": "audio/mpeg",
    "wav": "audio/wav",
    "mp4": "video/mp4",
    "webm": "video/webm"
}


# Get materials
@materials_bp.route("", methods=["GET"])
@login_required
def get_materials():

    scope = request.args.get("scope")
    user = current_user()

    query = Material.query

    if scope == "teacher":

        if user.role != "teacher":
            return jsonify({"error": "Teacher access is required."}), 403

        query = query.filter_by(
            owner_role="teacher",
            owner_id=user.id
        )

    elif scope == "student":

        if user.role != "student":
            return jsonify({"error": "Student access is required."}), 403

        query = query.filter_by(
            owner_role="student",
            owner_id=user.id
        )

    elif scope == "shared":

        query = query.filter_by(
            owner_role="teacher",
            visibility="shared"
        )

    else:
        return jsonify({
            "error": "Invalid material scope."
        }), 400

    materials = query.order_by(
        Material.created_at.desc()
    ).all()

    return jsonify({
        "items": [item.to_dict() for item in materials]
    })


# Get a single material
@materials_bp.route("/<material_id>", methods=["GET"])
@login_required
def get_material(material_id):

    material = db.session.get(Material, material_id)

    if not material or not can_access_material(current_user(), material):
        return jsonify({
            "error": "Material not found."
        }), 404

    return jsonify({
        "item": material.to_dict()
    })


# Upload a material
@materials_bp.route("", methods=["POST"])
@login_required
def upload_material():

    file = request.files.get("file")
    owner_role = request.form.get("ownerRole")
    user = current_user()

    if owner_role != user.role:
        return jsonify({
            "error": "You cannot upload materials for another role."
        }), 403

    if not file or not file.filename:
        return jsonify({
            "error": "No file selected."
        }), 400

    filename = secure_filename(file.filename)

    if not filename or "." not in filename:
        return jsonify({
            "error": "Invalid filename."
        }), 400

    extension = filename.rsplit(".", 1)[1].lower()

    if extension not in current_app.config["ALLOWED_EXTENSIONS"]:
        return jsonify({
            "error": "Unsupported file type."
        }), 400

    material_id = str(uuid4())

    stored_name = f"{material_id}.{extension}"

    file_path = (
        Path(current_app.config["UPLOAD_FOLDER"])
        / stored_name
    )

    material = Material(
        id=material_id,
        title=filename,
        file_name=filename,
        stored_name=stored_name,
        file_type=FILE_TYPES[extension],
        mime_type=MIME_TYPES[extension],
        owner_id=user.id,
        owner_role=user.role,
        visibility="private",
        status="ready"
    )

    try:

        file.save(file_path)

        if file_path.stat().st_size == 0:
            file_path.unlink(missing_ok=True)

            return jsonify({
                "error": "The uploaded file is empty."
            }), 400

        db.session.add(material)
        db.session.commit()

    except Exception:

        db.session.rollback()

        file_path.unlink(missing_ok=True)

        current_app.logger.exception("Upload failed")

        return jsonify({
            "error": "Unable to upload material."
        }), 500

    return jsonify({
        "item": material.to_dict()
    }), 201


# Share or unshare a material
@materials_bp.route(
    "/<material_id>/visibility",
    methods=["PATCH"]
)
@login_required
def update_visibility(material_id):

    material = db.session.get(Material, material_id)

    if not material or material.owner_id != current_user().id:
        return jsonify({
            "error": "Material not found."
        }), 404

    if material.owner_role != "teacher":
        return jsonify({
            "error": "Only teacher materials can be shared."
        }), 403

    data = request.get_json(silent=True) or {}

    visibility = data.get("visibility")

    if visibility not in ["shared", "private"]:
        return jsonify({
            "error": "Invalid visibility."
        }), 400

    material.visibility = visibility

    db.session.commit()

    return jsonify({
        "item": material.to_dict()
    })


# Serve uploaded files
@materials_bp.route(
    "/<material_id>/file",
    methods=["GET"]
)
@login_required
def serve_file(material_id):

    material = db.session.get(Material, material_id)

    if not material or not can_access_material(current_user(), material):
        return jsonify({
            "error": "Material not found."
        }), 404

    response = send_from_directory(
        current_app.config["UPLOAD_FOLDER"],
        material.stored_name,
        mimetype=material.mime_type,
        download_name=material.file_name,
        conditional=True
    )

    response.headers["X-Content-Type-Options"] = "nosniff"

    return response


# Delete a material
@materials_bp.route(
    "/<material_id>",
    methods=["DELETE"]
)
@login_required
def delete_material(material_id):

    material = db.session.get(Material, material_id)

    if not material or material.owner_id != current_user().id:
        return jsonify({
            "error": "Material not found."
        }), 404

    file_path = (
        Path(current_app.config["UPLOAD_FOLDER"])
        / material.stored_name
    )

    try:

        db.session.delete(material)
        db.session.commit()

    except Exception:

        db.session.rollback()

        return jsonify({
            "error": "Unable to delete material."
        }), 500

    try:
        file_path.unlink(missing_ok=True)

    except OSError:
        current_app.logger.exception("File cleanup failed")

    return jsonify({
        "success": True
    })