from flask_sqlalchemy import SQLAlchemy
from datetime import datetime, timezone

db = SQLAlchemy()


class Material(db.Model):

    __tablename__ = "materials"

    id = db.Column(db.String(36), primary_key=True)

    title = db.Column(db.String(255), nullable=False)

    file_name = db.Column(db.String(255), nullable=False)

    stored_name = db.Column(db.String(255), nullable=False)

    file_type = db.Column(db.String(20), nullable=False)

    mime_type = db.Column(db.String(100), nullable=False)

    owner_id = db.Column(db.String(50), nullable=False)

    owner_role = db.Column(db.String(20), nullable=False)

    visibility = db.Column(
        db.String(20), default="private", nullable=False
    )

    status = db.Column(
        db.String(20), default="ready", nullable=False
    )

    created_at = db.Column(
        db.DateTime,
        default=lambda: datetime.now(timezone.utc)
    )

    def to_dict(self):

        return {
            "id": self.id,
            "title": self.title,
            "fileName": self.file_name,
            "fileType": self.file_type,
            "mimeType": self.mime_type,
            "ownerId": self.owner_id,
            "ownerRole": self.owner_role,
            "visibility": self.visibility,
            "status": self.status,
            "createdAt": self.created_at.isoformat(),
            "fileUrl": f"/api/materials/{self.id}/file"
        }