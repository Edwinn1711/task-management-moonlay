import uuid


def test_list_users_is_sorted_and_hides_password_hashes(client, users):
    response = client.get("/api/users")
    assert response.status_code == 200
    assert response.json() == [
        {"id": users["ani"], "name": "Ani Wijaya", "email": "ani@example.com"},
        {"id": users["budi"], "name": "Budi Santoso", "email": "budi@example.com"},
    ]


def test_read_user(client, users):
    assert client.get(f"/api/users/{users['ani']}").json()["name"] == "Ani Wijaya"
    assert client.get(f"/api/users/{uuid.uuid4()}").status_code == 404
    assert client.get("/api/users/not-a-uuid").status_code == 422
