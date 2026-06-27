from pydantic_settings import BaseSettings, SettingsConfigDict
from pydantic import field_validator


class Settings(BaseSettings):
    project_name: str = "School Superapp"
    api_version: str = "1.0.0"
    api_prefix: str = "/api/v1"
    database_url: str = "postgresql+asyncpg://neondb_owner:npg_3LqTmKMz5dtn@ep-jolly-salad-aohmi1nd-pooler.c-2.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require"
    jwt_secret: str = "replace-with-env-secret"
    jwt_algorithm: str = "HS256"

    supabase_url: str = "https://avjwebzvbttuglasiied.supabase.co"
    supabase_key: str = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImF2andlYnp2YnR0dWdsYXNpaWVkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODI1Mzk1NzcsImV4cCI6MjA5ODExNTU3N30.l_9rUSGYgXZ_IttiCFm947WcCJ7bawPvtz41Sn_Ryg0"
    supabase_jwt_secret: str = "F0ae+S945zxh8In7k0Ar8awFBat+uc6+0L/EgkL5apuCAqMLRgjY4FTqyEPbIvFEI57O8ERwDLaFJz7vHy0Qrg=="


    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8")

    @field_validator("database_url", mode="before")
    @classmethod
    def assemble_db_url(cls, v: str) -> str:
        if v:
            if v.startswith("postgresql://"):
                return v.replace("postgresql://", "postgresql+asyncpg://", 1)
            elif v.startswith("postgres://"):
                return v.replace("postgres://", "postgresql+asyncpg://", 1)
        return v


settings = Settings()

