import os
import sys
import tempfile
import pytest

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))
from config import TestConfig
from app import create_app
from app.extensions import db
from app.models import ClubHeadProfile, Skill, User


@pytest.fixture
def app():
    upload_dir = tempfile.mkdtemp(prefix="cc_test_uploads_")

    class IsolatedTestConfig(TestConfig):
        UPLOAD_FOLDER = upload_dir

    flask_app = create_app(IsolatedTestConfig)
    with flask_app.app_context():
        db.create_all()
        yield flask_app
        db.session.remove()
        db.drop_all()


@pytest.fixture
def client(app):
    return app.test_client()


@pytest.fixture
def seeded_entities(app):
    with app.app_context():
        admin = User(email="admin@college.edu", full_name="Site Admin", role="admin", is_active=True)
        admin.set_password("AdminPass123!")
        db.session.add(admin)

        head_user = User(email="head@college.edu", full_name="Club Head One", role="club_head", is_active=True)
        head_user.set_password("HeadPass123!")
        db.session.add(head_user)
        db.session.flush()
        head_profile = ClubHeadProfile(user_id=head_user.id, department="CSE", designation="President")
        db.session.add(head_profile)

        head2_user = User(email="head2@college.edu", full_name="Club Head Two", role="club_head", is_active=True)
        head2_user.set_password("HeadPass123!")
        db.session.add(head2_user)
        db.session.flush()
        head2_profile = ClubHeadProfile(user_id=head2_user.id, department="ECE", designation="Lead")
        db.session.add(head2_profile)

        py = Skill(name="Python", slug="python", category="Technical")
        sql = Skill(name="SQL", slug="sql", category="Technical")
        git = Skill(name="Git", slug="git", category="Technical")
        ml = Skill(name="Machine Learning", slug="machine-learning", category="AI & Data")
        db.session.add_all([py, sql, git, ml])
        db.session.commit()

        return {
            "admin_email": admin.email,
            "head_email": head_user.email,
            "head_profile_id": head_profile.id,
            "head2_email": head2_user.email,
            "head2_profile_id": head2_profile.id,
            "skills": {"Python": py.id, "SQL": sql.id, "Git": git.id, "Machine Learning": ml.id},
        }
