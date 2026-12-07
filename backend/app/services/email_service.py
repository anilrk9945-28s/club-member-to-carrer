import smtplib
from email.message import EmailMessage
from flask import current_app


def is_smtp_configured() -> bool:
    cfg = current_app.config
    return bool(
        cfg.get("MAIL_SERVER")
        and cfg.get("MAIL_USERNAME")
        and cfg.get("MAIL_PASSWORD")
    )


def send_email(
    to_email: str | None,
    subject: str,
    body_text: str,
    body_html: str | None = None,
) -> tuple[bool, str]:
    """Send an email via configured SMTP server (or record in test mode)."""
    if not to_email:
        return False, "No recipient email address configured"

    cfg = current_app.config
    if cfg.get("TESTING"):
        cfg.setdefault("SENT_TEST_EMAILS", []).append(
            {"to": to_email, "subject": subject, "body_text": body_text}
        )
        return True, "Recorded in test outbox"

    server_host = (cfg.get("MAIL_SERVER") or "").strip()
    username = (cfg.get("MAIL_USERNAME") or "").strip()
    # Gmail App Passwords are often copied with spaces ("abcd efgh ijkl mnop"); strip spaces safely
    password = (cfg.get("MAIL_PASSWORD") or "").replace(" ", "").strip()
    port = int(cfg.get("MAIL_PORT") or 587)
    use_tls = bool(cfg.get("MAIL_USE_TLS", True))
    use_ssl = bool(cfg.get("MAIL_USE_SSL", False))
    sender = (cfg.get("MAIL_DEFAULT_SENDER") or username or "").strip()

    if not server_host or not username or not password:
        return (
            False,
            "SMTP credentials not configured (set MAIL_SERVER, MAIL_USERNAME, MAIL_PASSWORD in backend/.env)",
        )

    msg = EmailMessage()
    msg["Subject"] = subject
    msg["From"] = sender
    msg["To"] = to_email
    msg.set_content(body_text)
    if body_html:
        msg.add_alternative(body_html, subtype="html")

    try:
        if use_ssl:
            with smtplib.SMTP_SSL(server_host, port, timeout=12) as smtp:
                smtp.login(username, password)
                smtp.send_message(msg)
        else:
            with smtplib.SMTP(server_host, port, timeout=12) as smtp:
                smtp.ehlo()
                if use_tls:
                    smtp.starttls()
                    smtp.ehlo()
                smtp.login(username, password)
                smtp.send_message(msg)
        return True, f"Email sent to {to_email}"
    except Exception as exc:
        current_app.logger.warning("Failed sending email to %s: %s", to_email, exc)
        return False, f"SMTP delivery failed: {type(exc).__name__}"
