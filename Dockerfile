FROM python:3.12-slim
WORKDIR /app
RUN pip install --no-cache-dir fastapi==0.116.1 uvicorn==0.35.0
COPY service.py reference.json intake.json ./
USER 65534:65534
CMD ["uvicorn","service:app","--host","0.0.0.0","--port","8765","--no-access-log"]
