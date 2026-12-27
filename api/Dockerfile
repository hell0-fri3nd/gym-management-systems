# Built from the root of the repository: docker build -f api/Dockerfile .
FROM python:3.13-slim AS build
WORKDIR /srv
ENV POETRY_VIRTUALENVS_IN_PROJECT=true
RUN pip install --no-cache-dir "poetry==2.4.3"
# The * lets the image build before poetry.lock is committed
COPY api/pyproject.toml api/poetry.lock* ./
RUN poetry install --only main --no-root --no-interaction --no-cache

FROM python:3.13-slim
WORKDIR /srv
ENV PATH="/srv/.venv/bin:$PATH" PYTHONUNBUFFERED=1 PYTHONDONTWRITEBYTECODE=1
RUN useradd --system --no-create-home --uid 10001 api
COPY --from=build /srv/.venv ./.venv
# The API reads its version from pyproject.toml
COPY api/pyproject.toml api/alembic.ini ./
COPY api/alembic ./alembic
COPY api/app ./app
USER api
EXPOSE 8000
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--timeout-graceful-shutdown", "3"]
