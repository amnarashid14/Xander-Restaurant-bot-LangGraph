FROM python:3.12-slim

# bring in uv (no pip needed)
COPY --from=ghcr.io/astral-sh/uv:latest /bin/uv /bin/uvx /bin/

WORKDIR /app

# copy dependency files first, then install
COPY pyproject.toml uv.lock ./
RUN uv sync --frozen --no-dev

# now copy the rest of your code
COPY . .

CMD uv run uvicorn main:app --host 0.0.0.0 --port $PORT