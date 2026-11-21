# Labs

One folder per chapter, one subfolder per lab: `labs/<chapter>/<lab>/docker-compose.yml`. Copy `_template/` to start. Rules: pinned images, ports bound to `127.0.0.1`, `internal: true` networks by default, `docker compose down -v` resets state.
