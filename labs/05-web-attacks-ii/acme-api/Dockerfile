# Acme Lab API: a small FICTIONAL REST + GraphQL API built to teach API security and modern
# authentication (Chapter 5). Every vulnerability is intentional (see app/api.py).
FROM python:3.12-slim
RUN pip install --no-cache-dir -r /dev/stdin < /app-requirements.txt 2>/dev/null || true
WORKDIR /app
COPY app/requirements.txt /app/requirements.txt
RUN pip install --no-cache-dir -r requirements.txt
COPY app/ /app/
RUN python3 seed.py
EXPOSE 5100
CMD ["python3", "api.py"]
