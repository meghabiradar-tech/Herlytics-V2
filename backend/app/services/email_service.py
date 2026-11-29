
import os
import smtplib
from email.message import EmailMessage


def send_email(to_email: str, subject: str, body: str) -> bool:
    """
    Send an email using configured SMTP credentials.
    Returns True if sent successfully, otherwise raises an exception.
    """

    smtp_host = os.getenv("MAIL_SERVER")
    smtp_port = int(os.getenv("MAIL_PORT", "465"))
    smtp_username = os.getenv("MAIL_USERNAME")
    smtp_password = os.getenv("MAIL_PASSWORD")
    sender_email = os.getenv("MAIL_FROM", smtp_username)
    use_tls = os.getenv("MAIL_USE_TLS", "false").lower() == "true"

    if not all([smtp_host, smtp_username, smtp_password, sender_email]):
        raise RuntimeError("Email SMTP configuration is incomplete.")

    message = EmailMessage()
    message["Subject"] = subject
    message["From"] = sender_email
    message["To"] = to_email
    message.set_content(body)

    if use_tls:
        with smtplib.SMTP(smtp_host, smtp_port, timeout=15) as server:
            server.ehlo()
            server.starttls()
            server.ehlo()
            server.login(smtp_username, smtp_password)
            server.send_message(message)
    else:
        with smtplib.SMTP_SSL(
            smtp_host, smtp_port, timeout=15
        ) as server:
            server.login(smtp_username, smtp_password)
            server.send_message(message)

    return True
