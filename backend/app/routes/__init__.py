from app.routes.health import health_bp
from app.routes.auth import auth_bp
from app.routes.students import students_bp, skills_bp
from app.routes.certificates import certificates_bp
from app.routes.clubs import clubs_bp
from app.routes.positions import positions_bp
from app.routes.recommendations import recommendations_bp
from app.routes.applications import applications_bp
from app.routes.opportunities import opportunities_bp
from app.routes.notifications import notifications_bp
from app.routes.reports import reports_bp
from app.routes.admin import admin_bp
from app.routes.community import community_bp


def register_blueprints(app):
    app.register_blueprint(health_bp, url_prefix="/api")
    app.register_blueprint(auth_bp, url_prefix="/api/auth")
    app.register_blueprint(students_bp, url_prefix="/api/students")
    app.register_blueprint(skills_bp, url_prefix="/api/skills")
    app.register_blueprint(certificates_bp, url_prefix="/api/certificates")
    app.register_blueprint(clubs_bp, url_prefix="/api/clubs")
    app.register_blueprint(positions_bp, url_prefix="/api/positions")
    app.register_blueprint(recommendations_bp, url_prefix="/api/recommendations")
    app.register_blueprint(applications_bp, url_prefix="/api/applications")
    app.register_blueprint(opportunities_bp, url_prefix="/api/opportunities")
    app.register_blueprint(notifications_bp, url_prefix="/api/notifications")
    app.register_blueprint(reports_bp, url_prefix="/api/reports")
    app.register_blueprint(admin_bp, url_prefix="/api/admin")
    app.register_blueprint(community_bp, url_prefix="/api/community")
