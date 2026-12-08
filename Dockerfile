FROM python:3.12-slim

# bring in uv (no pip needed)
COPY --from=ghcr.io/astral-sh/uv:latest /uv /uvx /bin/

#where your backend code is
WORKDIR /app/backend

# copy dependency files first, then install
COPY pyproject.toml uv.lock ./
RUN uv sync --frozen --no-dev

# now copy the rest of your code
COPY . .

#listing backend's file
# CMD ["sh", "-c", "pwd && ls -la && ls -la backend"]
EXPOSE 8000
#start command 
CMD ["uv", "run", "python", "start.py"]
# CMD ["sh", "-c", "uv run uvicorn --app-dir backend main:app --host 0.0.0.0 --port $PORT"]