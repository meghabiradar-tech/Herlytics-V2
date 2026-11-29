import os
import resend


def send_email(to_email: str, subject: str, body: str) -> bool:
    api_key = os.getenv("RESEND_API_KEY")
    sender_email = os.getenv("MAIL_FROM")

    if not api_key or not sender_email:
        raise RuntimeError("Resend email configuration is incomplete.")

    resend.api_key = api_key

    params = {
        "from": sender_email,
        "to": [to_email],
        "subject": subject,
        "text": body,
    }

    resend.Emails.send(params)
    return True