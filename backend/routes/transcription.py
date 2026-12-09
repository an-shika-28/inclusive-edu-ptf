
from flask import Blueprint, request, jsonify, current_app

from pathlib import Path
from uuid import uuid4
from threading import Lock
from concurrent.futures import ThreadPoolExecutor

from auth import can_access_material, current_user, login_required
from models import db, Material
from services.transcription_service import transcribe_file


transcription_bp = Blueprint(
    "transcription",
    __name__,
    url_prefix="/api/accessibility"
)

jobs = {}
jobs_lock = Lock()

executor = ThreadPoolExecutor(max_workers=1)


def run_transcription(job_id, file_path, logger):

    try:

        result = transcribe_file(file_path)

        with jobs_lock:

            jobs[job_id].update({
                "status": "completed",
                **result
            })

    except Exception:

        logger.exception("Transcription failed")

        with jobs_lock:

            jobs[job_id].update({
                "status": "failed",
                "error": (
                    "Unable to transcribe this file. "
                    "Check the file format and backend terminal."
                )
            })


@transcription_bp.post("/transcribe")
@login_required
def start_transcription():

    data = request.get_json(silent=True) or {}

    material_id = data.get("materialId")

    if not isinstance(material_id, str) or not material_id:

        return jsonify({
            "error": "Material ID is required."
        }), 400

    material = db.session.get(Material, material_id)

    if not material or not can_access_material(current_user(), material):
        return jsonify({
            "error": "Material not found."
        }), 404

    if material.file_type not in ("audio", "video"):

        return jsonify({
            "error": "Only audio and video files are supported."
        }), 400

    if material.status != "ready":

        return jsonify({
            "error": "Material is not ready."
        }), 409

    file_path = (
        Path(current_app.config["UPLOAD_FOLDER"])
        / material.stored_name
    )

    if not file_path.is_file():

        return jsonify({
            "error": "Uploaded file is missing."
        }), 404

    with jobs_lock:

        # Reuse an existing successful or active job.
        for existing_id, job in jobs.items():

            if (
                job["materialId"] == material_id
                and job["status"] in ("processing", "completed")
            ):

                return jsonify({
                    "jobId": existing_id,
                    "status": job["status"]
                }), 200

        active_jobs = sum(
            job["status"] == "processing"
            for job in jobs.values()
        )

        if active_jobs >= 3:

            return jsonify({
                "error": "Transcription queue is busy. Try again later."
            }), 429

        # Limit completed job history in memory.
        if len(jobs) >= 100:

            for old_id in list(jobs):

                if jobs[old_id]["status"] != "processing":

                    del jobs[old_id]
                    break

        job_id = str(uuid4())

        jobs[job_id] = {
            "jobId": job_id,
            "materialId": material_id,
            "status": "processing"
        }

    executor.submit(
        run_transcription,
        job_id,
        file_path,
        current_app.logger
    )

    return jsonify({
        "jobId": job_id,
        "status": "processing"
    }), 202


@transcription_bp.get("/transcribe/<job_id>")
@login_required
def get_transcription(job_id):

    with jobs_lock:

        job = jobs.get(job_id)

        if not job:

            return jsonify({
                "error": "Transcription job not found."
            }), 404

        result = dict(job)

    material = db.session.get(Material, result["materialId"])

    if not material or not can_access_material(current_user(), material):
        return jsonify({
            "error": "Transcription job not found."
        }), 404

    return jsonify(result)
