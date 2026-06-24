from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import create_engine, Column, Integer, String, Boolean
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, Session
from pydantic import BaseModel
from typing import Optional

# DB 설정
DATABASE_URL = "sqlite:///./todos.db"
engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

# DB 모델 (테이블 구조 정의)
class Todo(Base):
    __tablename__ = "todos"
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    completed = Column(Boolean, nullable=False, default=False)
    date = Column(String, nullable=False)

# Pydantic 스키마 (요청/응답 데이터 구조 정의)

# C, U 할때 사용
class TodoCreate(BaseModel):
    # 생성 시 필요한 필드를 직접 추가해보세요
    title: str
    completed: bool
    date: str

class TodoResponse(BaseModel):
    id: int
    title: str
    completed: bool
    date: str
    model_config = {"from_attributes": True}

# 테이블 생성
Base.metadata.create_all(bind=engine)

# FastAPI 앱 생성
app = FastAPI(title="Todo API")

# FastAPI 앱 미들웨어 및 CORS 설정
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# DB 세션 의존성
def get_db():
    # 필요한 부분을 직접 작성해보세요.
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
    pass

# 엔드포인트 구현
# API 목록에 해당되는 부분을 직접 구현해보세요.

# Create
@app.post('/todos', response_model=TodoResponse)
def create_todo(todo: TodoCreate, db: Session = Depends(get_db)):
    new_todo = Todo(title=todo.title, completed=False, date=todo.date)
    db.add(new_todo)
    db.commit()
    db.refresh(new_todo)
    return new_todo

# Read
@app.get('/todos', response_model=list[TodoResponse])
def read_todo(completed: Optional[bool] = None, date: Optional[str] = None, db: Session = Depends(get_db)):
    todo = db.query(Todo)
    if completed is not None:
        todo = todo.filter(Todo.completed == completed)
    if date is not None:
        todo = todo.filter(Todo.date == date)
    return todo.all()

# Update
@app.put('/todos/{id}', response_model=TodoResponse)
def update_todo(todo: TodoCreate, id: int, db: Session = Depends(get_db)):
    updated_todo = db.query(Todo).filter(Todo.id == id).first()
    if not updated_todo:
        raise HTTPException(status_code=404, detail='not found')

    updated_todo.title = todo.title # type: ignore
    updated_todo.completed = todo.completed # type: ignore
    updated_todo.date = todo.date # type: ignore
    
    db.commit()
    db.refresh(updated_todo)
    return updated_todo

# Delete
@app.delete('/todos/{id}', response_model=TodoResponse)
def delete_todo(id: int, db: Session = Depends(get_db)):
    deleted_todo = db.query(Todo).filter(Todo.id == id).first()
    if not deleted_todo:
        raise HTTPException(status_code=404, detail='not found')
    
    db.delete(deleted_todo)
    db.commit()
    return deleted_todo