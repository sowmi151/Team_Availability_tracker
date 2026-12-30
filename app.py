import sqlite3

from flask import Flask, jsonify, render_template, request
from werkzeug.exceptions import HTTPException

import database

app = Flask(__name__)


def error(message, status):
    return jsonify(error=message), status


@app.get("/")
def index():
    return render_template("index.html")


@app.get("/members")
def list_members():
    return jsonify(database.get_members())


@app.patch("/members/<int:member_id>")
def update_member(member_id):
    data = request.get_json(silent=True)
    # Only real JSON true/false is accepted (not 1, 0 or "true").
    if not isinstance(data, dict) or not isinstance(data.get("available"), bool):
        return error('Send JSON like {"available": true}.', 400)
    # SQLite cannot store IDs larger than this.
    if member_id > 2**63 - 1:
        return error("Member not found.", 404)
    member = database.set_availability(member_id, data["available"])
    if member is None:
        return error("Member not found.", 404)
    return jsonify(member)


@app.errorhandler(sqlite3.Error)
def database_error(exc):
    app.logger.error("Database error: %s", exc)
    return error("The database could not be reached. Please try again.", 500)


@app.errorhandler(HTTPException)
def http_error(exc):
    return error(exc.description, exc.code)


database.init_db()

if __name__ == "__main__":
    app.run()
