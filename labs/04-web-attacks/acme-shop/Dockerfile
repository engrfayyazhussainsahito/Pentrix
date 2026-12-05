# Acme Lab Shop: a small FICTIONAL web app built to teach the OWASP Top 10:2025. Every
# vulnerability is intentional (see the comments in app.py and the matching chapter labs).
FROM python:3.12-slim
RUN apt-get update && apt-get install -y --no-install-recommends iputils-ping && rm -rf /var/lib/apt/lists/*
RUN pip install --no-cache-dir flask==3.1.3 pyjwt==2.10.1
WORKDIR /app
COPY app/ /app/
RUN python3 seed.py
EXPOSE 5000
CMD ["python3", "app.py"]
