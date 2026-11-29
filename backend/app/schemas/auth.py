from pydantic import BaseModel, EmailStr, field_validator


class LoginRequest(BaseModel):
    email: EmailStr
    password: str

    @field_validator("password")
    @classmethod
    def validate_password(cls, value):
        if not value:
            raise ValueError("Password cannot be empty")
        if len(value) > 128:
            raise ValueError("Password is too long")
        return value


class TokenResponse(BaseModel):
    access_token: str
    token_type: str