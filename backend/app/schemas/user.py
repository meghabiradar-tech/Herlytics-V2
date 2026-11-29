from pydantic import BaseModel, EmailStr, ConfigDict, field_validator


class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str

    @field_validator("name")
    @classmethod
    def validate_name(cls, value):
        value = value.strip()

        if len(value) < 2:
            raise ValueError("Name must contain at least 2 characters")

        if len(value) > 100:
            raise ValueError("Name cannot exceed 100 characters")

        return value

    @field_validator("password")
    @classmethod
    def validate_password(cls, value):
        if len(value) < 8:
            raise ValueError("Password must be at least 8 characters long")

        if len(value) > 128:
            raise ValueError("Password is too long")

        return value


class UserResponse(BaseModel):
    id: int
    name: str
    email: EmailStr
    profile_picture: str | None = None

    model_config = ConfigDict(from_attributes=True)