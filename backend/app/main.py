from fastapi import APIRouter, FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException

from app.routers import auth, chat, dashboard, tasks, users
from app.schemas import ErrorResponse, FieldError

app = FastAPI(
    title="TaskFlow API",
    version="1.0.0",
    responses={422: {"model": ErrorResponse, "description": "Invalid input"}},
)

api = APIRouter(prefix="/api")
api.include_router(auth.router)
api.include_router(users.router)
api.include_router(tasks.router)
api.include_router(dashboard.router)
api.include_router(chat.router)
app.include_router(api)


# Both handlers return ErrorResponse, so clients only deal with one error shape.
@app.exception_handler(HTTPException)
def handle_http_error(_: Request, exc: HTTPException) -> JSONResponse:
    return JSONResponse(
        ErrorResponse(detail=exc.detail).model_dump(),
        status_code=exc.status_code,
        headers=exc.headers,
    )


@app.exception_handler(RequestValidationError)
def handle_validation_error(_: Request, exc: RequestValidationError) -> JSONResponse:
    body = ErrorResponse(
        detail="Invalid input",
        errors=[
            FieldError(
                field=".".join(str(part) for part in error["loc"][1:]),
                message=error["msg"].removeprefix("Value error, "),
            )
            for error in exc.errors()
        ],
    )
    return JSONResponse(body.model_dump(), status_code=422)
