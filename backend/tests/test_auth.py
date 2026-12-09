import unittest

from werkzeug.security import check_password_hash

from app import create_app
from models import Material, User, db


class AuthenticationTests(unittest.TestCase):

    def setUp(self):
        self.app = create_app({
            "TESTING": True,
            "SECRET_KEY": "test-secret-key",
            "SQLALCHEMY_DATABASE_URI": "sqlite:///:memory:",
            "SESSION_COOKIE_SECURE": False,
            "TEACHER_SIGNUP_CODE": "test-teacher-signup-code-with-at-least-32-characters"
        })
        self.context = self.app.app_context()
        self.context.push()
        db.create_all()
        self.client = self.app.test_client()

    def tearDown(self):
        db.session.remove()
        db.drop_all()
        self.context.pop()

    def register_student(self, email="student@example.com", password="secure-pass-123"):
        return self.client.post(
            "/api/auth/register",
            json={
                "email": email,
                "password": password,
                "role": "student"
            }
        )

    def test_registration_validates_email_password_and_unique_address(self):
        self.assertEqual(
            self.client.post(
                "/api/auth/register",
                json={"email": " ", "password": "secure-pass-123"}
            ).status_code,
            400
        )
        self.assertEqual(
            self.client.post(
                "/api/auth/register",
                json={"email": "invalid-email", "password": "secure-pass-123"}
            ).status_code,
            400
        )
        self.assertEqual(
            self.client.post(
                "/api/auth/register",
                json={"email": "student@example.com", "password": "short"}
            ).status_code,
            400
        )
        self.assertEqual(
            self.client.post(
                "/api/auth/register",
                json={
                    "email": "teacher@example.com",
                    "password": "secure-pass-123",
                    "role": "teacher"
                }
            ).status_code,
            403
        )

        response = self.register_student(" Student@Example.com ")

        self.assertEqual(response.status_code, 201)
        user = User.query.one()
        self.assertEqual(user.email, "student@example.com")
        self.assertNotEqual(user.password_hash, "secure-pass-123")
        self.assertTrue(check_password_hash(user.password_hash, "secure-pass-123"))
        self.assertEqual(
            self.register_student("STUDENT@example.com").status_code,
            409
        )

    def test_teacher_signup_assigns_role_on_backend(self):
        legacy_material = Material(
            id="legacy-material",
            title="Legacy student material",
            file_name="legacy.txt",
            stored_name="legacy.txt",
            file_type="text",
            mime_type="text/plain",
            owner_id="student01",
            owner_role="student"
        )
        db.session.add(legacy_material)
        db.session.commit()

        invalid_code = self.client.post(
            "/api/auth/register/teacher",
            json={
                "email": "teacher@example.com",
                "password": "secure-pass-123",
                "teacherSignupCode": "incorrect-code"
            }
        )
        self.assertEqual(invalid_code.status_code, 403)

        configured_code = self.app.config["TEACHER_SIGNUP_CODE"]
        self.app.config["TEACHER_SIGNUP_CODE"] = ""
        unconfigured_signup = self.client.post(
            "/api/auth/register/teacher",
            json={
                "email": "teacher@example.com",
                "password": "secure-pass-123",
                "teacherSignupCode": configured_code
            }
        )
        self.assertEqual(unconfigured_signup.status_code, 503)
        self.app.config["TEACHER_SIGNUP_CODE"] = configured_code

        response = self.client.post(
            "/api/auth/register/teacher",
            json={
                "email": "teacher@example.com",
                "password": "secure-pass-123",
                "displayName": "Teacher",
                "teacherSignupCode": configured_code
            }
        )

        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.json["user"]["role"], "teacher")
        self.assertEqual(
            db.session.get(Material, "legacy-material").owner_id,
            "student01"
        )
        self.assertEqual(
            self.client.get("/api/auth/me").json["user"]["role"],
            "teacher"
        )
        self.assertEqual(
            self.client.get("/api/materials?scope=teacher").status_code,
            200
        )
        self.assertEqual(
            self.client.post(
                "/api/auth/register/teacher",
                json={
                    "email": "teacher@example.com",
                    "password": "secure-pass-123",
                    "teacherSignupCode": configured_code
                }
            ).status_code,
            409
        )
        self.assertEqual(
            self.client.post(
                "/api/auth/register/teacher",
                json={
                    "email": "student@example.com",
                    "password": "secure-pass-123",
                    "role": "student"
                }
            ).status_code,
            403
        )

    def test_teacher_accounts_are_created_by_the_admin_command(self):
        result = self.app.test_cli_runner().invoke(
            args=["create-teacher"],
            input=(
                "teacher@example.com\n"
                "secure-pass-123\n"
                "secure-pass-123\n"
            )
        )

        self.assertEqual(result.exit_code, 0, result.output)
        teacher = User.query.one()
        self.assertEqual(teacher.role, "teacher")
        self.assertTrue(
            check_password_hash(teacher.password_hash, "secure-pass-123")
        )

    def test_first_student_registration_claims_legacy_student_materials(self):
        legacy_material = Material(
            id="legacy-material",
            title="Legacy material",
            file_name="legacy.txt",
            stored_name="legacy.txt",
            file_type="text",
            mime_type="text/plain",
            owner_id="student01",
            owner_role="student"
        )
        db.session.add(legacy_material)
        db.session.commit()

        response = self.register_student()

        self.assertEqual(response.status_code, 201)
        self.assertEqual(
            db.session.get(Material, "legacy-material").owner_id,
            response.json["user"]["id"]
        )

    def test_private_materials_are_not_visible_to_other_student_accounts(self):
        legacy_material = Material(
            id="legacy-material",
            title="Private material",
            file_name="private.txt",
            stored_name="private.txt",
            file_type="text",
            mime_type="text/plain",
            owner_id="student01",
            owner_role="student"
        )
        db.session.add(legacy_material)
        db.session.commit()

        self.assertEqual(self.register_student().status_code, 201)
        self.client.post("/api/auth/logout")
        self.assertEqual(
            self.register_student("second@example.com").status_code,
            201
        )

        self.assertEqual(
            self.client.get("/api/materials/legacy-material").status_code,
            404
        )

    def test_login_session_and_logout(self):
        self.assertEqual(
            self.client.post(
                "/api/auth/login",
                json={"email": "student@example.com", "password": ""}
            ).status_code,
            400
        )

        self.register_student()
        self.client.post("/api/auth/logout")

        invalid_login = self.client.post(
            "/api/auth/login",
            json={
                "email": "student@example.com",
                "password": "incorrect-password"
            }
        )
        self.assertEqual(invalid_login.status_code, 401)
        self.assertEqual(invalid_login.json["error"], "Invalid email or password.")

        login = self.client.post(
            "/api/auth/login",
            json={
                "email": "STUDENT@example.com",
                "password": "secure-pass-123"
            }
        )
        self.assertEqual(login.status_code, 200)
        self.assertEqual(
            self.client.get("/api/auth/me").json["user"]["email"],
            "student@example.com"
        )

        self.assertEqual(self.client.post("/api/auth/logout").status_code, 200)
        self.assertEqual(self.client.get("/api/auth/me").status_code, 401)

    def test_login_enforces_the_selected_account_role(self):
        self.register_student()
        self.client.post("/api/auth/logout")

        teacher_result = self.app.test_cli_runner().invoke(
            args=["create-teacher"],
            input=(
                "teacher@example.com\n"
                "secure-pass-123\n"
                "secure-pass-123\n"
            )
        )
        self.assertEqual(teacher_result.exit_code, 0, teacher_result.output)

        invalid_role = self.client.post(
            "/api/auth/login",
            json={
                "email": "student@example.com",
                "password": "secure-pass-123",
                "role": []
            }
        )
        self.assertEqual(invalid_role.status_code, 400)

        student_as_teacher = self.client.post(
            "/api/auth/login",
            json={
                "email": "student@example.com",
                "password": "secure-pass-123",
                "role": "teacher"
            }
        )
        self.assertEqual(student_as_teacher.status_code, 401)
        self.assertEqual(self.client.get("/api/auth/me").status_code, 401)

        student_login = self.client.post(
            "/api/auth/login",
            json={
                "email": "student@example.com",
                "password": "secure-pass-123",
                "role": "student"
            }
        )
        self.assertEqual(student_login.status_code, 200)
        self.assertEqual(student_login.json["user"]["role"], "student")
        self.assertEqual(
            self.client.get("/api/materials?scope=teacher").status_code,
            403
        )
        self.client.post("/api/auth/logout")

        teacher_as_student = self.client.post(
            "/api/auth/login",
            json={
                "email": "teacher@example.com",
                "password": "secure-pass-123",
                "role": "student"
            }
        )
        self.assertEqual(teacher_as_student.status_code, 401)
        self.assertEqual(self.client.get("/api/auth/me").status_code, 401)

        teacher_login = self.client.post(
            "/api/auth/login",
            json={
                "email": "teacher@example.com",
                "password": "secure-pass-123",
                "role": "teacher"
            }
        )
        self.assertEqual(teacher_login.status_code, 200)
        self.assertEqual(teacher_login.json["user"]["role"], "teacher")
        self.assertEqual(
            self.client.get("/api/materials?scope=teacher").status_code,
            200
        )
        self.assertEqual(
            self.client.get("/api/materials?scope=student").status_code,
            403
        )

    def test_invalid_session_is_rejected(self):
        self.client.set_cookie("session", "invalid-session-cookie")
        self.assertEqual(self.client.get("/api/auth/me").status_code, 401)

    def test_protected_material_routes_enforce_authentication_and_role(self):
        self.assertEqual(
            self.client.get("/api/materials?scope=student").status_code,
            401
        )

        self.register_student()
        self.assertEqual(
            self.client.get("/api/materials?scope=student").status_code,
            200
        )
        self.assertEqual(
            self.client.get("/api/materials?scope=teacher").status_code,
            403
        )

    def test_state_changing_requests_reject_untrusted_origins(self):
        response = self.client.post(
            "/api/auth/register",
            json={
                "email": "student@example.com",
                "password": "secure-pass-123"
            },
            headers={"Origin": "https://untrusted.example"}
        )

        self.assertEqual(response.status_code, 403)


if __name__ == "__main__":
    unittest.main()
