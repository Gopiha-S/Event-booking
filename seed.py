import sqlite3
from pathlib import Path

connection = sqlite3.connect("events.db")
if connection.execute("SELECT COUNT(*) FROM events").fetchone()[0] == 0:
    connection.executescript(Path("seed_data.sql").read_text())
    print("Test data added.")
else:
    print("Events already exist, nothing added.")
connection.close()
