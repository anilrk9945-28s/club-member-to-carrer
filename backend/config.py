import os
import tempfile
from datetime import timedelta
from dotenv import load_dotenv
from sqlalchemy.engine import URL

BASE_DIR = os.path.abspath(os.path.dirname(__file__))
load_dotenv(os.path.join(BASE_DIR, ".env"))


def _resolve_database_url() -> str | URL:
    explicit = os.getenv("DATABASE_URL", "").strip()
    if explicit and "your_password" not in explicit:
        if explicit.startswith("mysql://"):
            explicit = "mysql+pymysql://" + explicit[len("mysql://") :]
        return explicit
    mysql_user = os.getenv("MYSQL_USER", "").strip()
    mysql_password = os.getenv("MYSQL_PASSWORD", "")
    mysql_host = os.getenv("MYSQL_HOST", "127.0.0.1").strip()
    mysql_port = int(os.getenv("MYSQL_PORT", "3306") or "3306")
    mysql_db = os.getenv("MYSQL_DB", "club_connect").strip()
    if mysql_user or mysql_password:
        return URL.create(
            drivername="mysql+pymysql",
            username=mysql_user or "root",
            password=mysql_password,
            host=mysql_host,
            port=mysql_port,
            database=mysql_db,
        )
    return explicit or "mysql+pymysql://root:@127.0.0.1:3306/club_connect"


def _resolve_upload_folder() -> str:
    if os.getenv("VERCEL"):
        return os.path.join(tempfile.gettempdir(), "club_connect_uploads")
    return os.path.abspath(
        os.path.join(BASE_DIR, os.getenv("UPLOAD_FOLDER", "uploads/certificates"))
    )


def _build_engine_options(db_url) -> dict:
    options: dict = {
        "pool_pre_ping": True,
        "pool_recycle": 280,
    }
    if str(db_url).startswith("mysql"):
        ssl_ca = os.getenv("MYSQL_SSL_CA", "").strip()
        ssl_enabled = os.getenv("MYSQL_SSL", "").strip().lower() in {"1", "true", "yes"}
        if ssl_ca:
            options["connect_args"] = {"ssl": {"ca": ssl_ca}}
        elif ssl_enabled:
            options["connect_args"] = {"ssl": {"ssl": True}}
    return options


class Config:
    ENV = os.getenv("FLASK_ENV", "production")
    SECRET_KEY = os.getenv("SECRET_KEY", "dev-only-change-secret-key-in-production")
    JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY", "dev-only-change-jwt-secret-in-production")
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(hours=12)
    JWT_REFRESH_TOKEN_EXPIRES = timedelta(days=7)

    SQLALCHEMY_DATABASE_URI = _resolve_database_url()
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    SQLALCHEMY_ENGINE_OPTIONS = _build_engine_options(SQLALCHEMY_DATABASE_URI)

    CORS_ORIGINS = [
        origin.strip()
        for origin in os.getenv(
            "CORS_ORIGINS",
            "http://localhost:5173,http://127.0.0.1:5173,http://localhost:5174,http://127.0.0.1:5174",
        ).split(",")
        if origin.strip()
    ]
    ALLOW_VERCEL_PREVIEWS = os.getenv("ALLOW_VERCEL_PREVIEWS", "true").strip().lower() in {
        "1",
        "true",
        "yes",
    }
    AUTO_INIT_DB = os.getenv("AUTO_INIT_DB", "false").strip().lower() in {"1", "true", "yes"}

    UPLOAD_FOLDER = _resolve_upload_folder()
    MAX_CONTENT_LENGTH = int(os.getenv("MAX_CONTENT_LENGTH_MB", "5")) * 1024 * 1024
    ALLOWED_CERTIFICATE_EXTENSIONS = {"pdf", "jpg", "jpeg", "png"}

    # Outbound Email (SMTP)
    MAIL_SERVER = os.getenv("MAIL_SERVER", "").strip()
    MAIL_PORT = int(os.getenv("MAIL_PORT", "587") or "587")
    MAIL_USE_TLS = os.getenv("MAIL_USE_TLS", "true").strip().lower() in {"1", "true", "yes"}
    MAIL_USE_SSL = os.getenv("MAIL_USE_SSL", "false").strip().lower() in {"1", "true", "yes"}
    MAIL_USERNAME = os.getenv("MAIL_USERNAME", "").strip()
    MAIL_PASSWORD = os.getenv("MAIL_PASSWORD", "")
    MAIL_DEFAULT_SENDER = os.getenv("MAIL_DEFAULT_SENDER", "").strip()

    PROPAGATE_EXCEPTIONS = False


class TestConfig(Config):
    TESTING = True
    SQLALCHEMY_DATABASE_URI = "sqlite:///:memory:"
    SQLALCHEMY_ENGINE_OPTIONS = {}
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(hours=1)
