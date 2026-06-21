from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    app_name: str = "Stellar Infuser"
    debug: bool = False

    database_url: str = "postgresql+asyncpg://stellar:stellar_secret@localhost:5432/stellar_infuser"
    redis_url: str = "redis://localhost:6379"

    secret_key: str = "change-me-in-production"
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 60

    openai_api_key: str = ""

    class Config:
        env_file = ".env"


settings = Settings()
