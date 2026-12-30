"""Create the PostgreSQL role and database named in DATABASE_URL.

Run once from the backend folder: python -m scripts.create_database
Asks for the password of the PostgreSQL superuser ("postgres"), which is not stored.
"""

from getpass import getpass

import psycopg
from psycopg import sql
from sqlalchemy import make_url

from app.config import settings


def main() -> None:
    url = make_url(settings.database_url)
    password = getpass("Password for PostgreSQL user 'postgres': ")
    role, database = sql.Identifier(url.username), sql.Identifier(url.database)

    with psycopg.connect(
        host=url.host,
        port=url.port or 5432,
        user="postgres",
        password=password,
        dbname="postgres",
        autocommit=True,
    ) as connection:
        if not connection.execute(
            "SELECT 1 FROM pg_roles WHERE rolname = %s", [url.username]
        ).fetchone():
            connection.execute(
                sql.SQL("CREATE ROLE {} LOGIN PASSWORD {}").format(
                    role, sql.Literal(url.password)
                )
            )
        if not connection.execute(
            "SELECT 1 FROM pg_database WHERE datname = %s", [url.database]
        ).fetchone():
            connection.execute(
                sql.SQL(
                    "CREATE DATABASE {} OWNER {} ENCODING 'UTF8' TEMPLATE template0"
                ).format(database, role)
            )
    print(f"Database '{url.database}' is ready.")


if __name__ == "__main__":
    main()
