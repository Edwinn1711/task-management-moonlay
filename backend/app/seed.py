"""Fill an empty database with demo users and tasks.

Run from the backend folder: python -m app.seed
Safe to run again: existing users are kept, and tasks are only added
when the tasks table is empty.
"""

from datetime import timedelta

from sqlalchemy import func, select

from app.config import settings, today
from app.database import SessionLocal
from app.models import Task, TaskStatus, User
from app.security import hash_password

USERS = {
    "john@example.com": "John Doe",
    "budi@example.com": "Budi Santoso",
    "ani@example.com": "Ani Wijaya",
    "devin@example.com": "Devin Siahaan",
    "rizky@example.com": "Rizky Pratama",
    "siti@example.com": "Siti Rahma",
}

TODO, IN_PROGRESS, DONE = TaskStatus.TODO, TaskStatus.IN_PROGRESS, TaskStatus.DONE

# (title, description, status, deadline in days from today, assignee email)
# Deadlines are relative so the demo always has overdue, today and upcoming tasks.
TASKS = [
    ("Update API endpoint", "Improve backend API functionality.", IN_PROGRESS, 0, "budi@example.com"),
    ("Fix bug notifikasi", "Fix notification functionality.", TODO, 1, "ani@example.com"),
    ("Desain UI dashboard", "Improve dashboard user interface.", DONE, -2, "devin@example.com"),
    ("Integrasi payment", "Integrate payment gateway functionality.", IN_PROGRESS, 3, "rizky@example.com"),
    ("Testing fitur chatbot", "Check chatbot answers against the task data.", TODO, 6, "siti@example.com"),
    ("Setup database schema", "Create the users and tasks tables.", DONE, -7, "budi@example.com"),
    ("Write API documentation", "Document every endpoint with sample requests.", TODO, 0, "john@example.com"),
    ("Review login flow", "Check validation and error messages on sign in.", IN_PROGRESS, -1, "ani@example.com"),
    ("Prepare sprint report", "Summarize completed work for the weekly meeting.", TODO, 2, "john@example.com"),
    ("Optimize task queries", "Review slow queries and add missing indexes.", TODO, 9, "rizky@example.com"),
    ("Update user onboarding guide", "Refresh the steps for new team members.", DONE, -4, "siti@example.com"),
    ("Responsive layout check", "Test every page on tablet and mobile widths.", IN_PROGRESS, 5, "devin@example.com"),
]


def seed() -> None:
    with SessionLocal.begin() as session:
        users = {user.email: user for user in session.scalars(select(User))}
        for email, name in USERS.items():
            if email not in users:
                users[email] = User(
                    name=name,
                    email=email,
                    password_hash=hash_password(settings.seed_user_password),
                )
                session.add(users[email])

        if session.scalar(select(func.count()).select_from(Task)) == 0:
            start = today()
            session.add_all(
                Task(
                    title=title,
                    description=description,
                    status=status,
                    deadline=start + timedelta(days=days),
                    assignee=users[email],
                )
                for title, description, status, days, email in TASKS
            )


if __name__ == "__main__":
    seed()
    print("Seed complete.")
