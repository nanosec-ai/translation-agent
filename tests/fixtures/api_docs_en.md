## Authentication

All API requests require a valid Bearer token in the `Authorization` header. To obtain a token, send a `POST` request to `/api/v2/auth/token` with your `client_id` and `client_secret` in a JSON payload.

### Example Request

```bash
curl -X POST https://api.example.com/api/v2/auth/token \
  -H "Content-Type: application/json" \
  -d '{"client_id": "abc123", "client_secret": "secret456"}'
```

The endpoint returns a JSON object containing `access_token` (string), `expires_in` (integer, seconds), and `token_type` (always "Bearer"). Tokens expire after 3600 seconds. Use the `DELETE /api/v2/auth/token` endpoint to revoke an active token.
