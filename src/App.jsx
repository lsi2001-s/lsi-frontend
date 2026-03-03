import { useState, useEffect } from 'react'
import axios from 'axios'
import './App.css'

// 백엔드 주소 설정 (환경변수가 있으면 환경변수 사용, 없으면 배포된 주소 사용)
const API_URL = import.meta.env.VITE_API_URL || 'https://lsi-package-6ff31eb3a112.herokuapp.com/todos'

function App() {
  const [todos, setTodos] = useState([])
  const [inputText, setInputText] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [editingId, setEditingId] = useState(null)
  const [editText, setEditText] = useState('')

  // 컴포넌트 마운트 시 할 일 목록 불러오기
  useEffect(() => {
    fetchTodos()
  }, [])

  // 1. 할 일 조회 (GET)
  const fetchTodos = async () => {
    try {
      setLoading(true)
      const response = await axios.get(API_URL)
      setTodos(response.data.data || [])
      setError(null)
    } catch (err) {
      console.error('할 일 목록을 불러오는 중 오류 발생:', err)
      setError('할 일 목록을 불러오지 못했습니다.')
    } finally {
      setLoading(false)
    }
  }

  // 2. 할 일 추가 (POST)
  const addTodo = async (e) => {
    e.preventDefault()
    if (!inputText.trim()) return

    try {
      const response = await axios.post(API_URL, {
        text: inputText
      })
      
      if (response.data.data) {
        setTodos([response.data.data, ...todos])
      }
      setInputText('') // 입력창 초기화
    } catch (err) {
      console.error('할 일 추가 중 오류 발생:', err)
      alert('할 일을 추가하지 못했습니다.')
    }
  }

  // 3. 할 일 수정 - 텍스트 수정 시작
  const startEditing = (todo) => {
    setEditingId(todo._id)
    setEditText(todo.text)
  }

  // 3. 할 일 수정 - 텍스트 수정 저장 (PUT)
  const saveEdit = async (id, isCompleted) => {
    if (!editText.trim()) {
      setEditingId(null)
      return
    }

    try {
      const response = await axios.put(`${API_URL}/${id}`, {
        text: editText,
        isCompleted: isCompleted
      })

      if (response.data.data) {
        setTodos(todos.map(todo => 
          todo._id === id ? response.data.data : todo
        ))
        setEditingId(null)
      }
    } catch (err) {
      console.error('할 일 수정 중 오류 발생:', err)
      alert('할 일을 수정하지 못했습니다.')
    }
  }

  // 3. 할 일 수정 - 완료 상태 변경 (PUT)
  const toggleComplete = async (id, currentText, isCompleted) => {
    try {
      const response = await axios.put(`${API_URL}/${id}`, {
        text: currentText,
        isCompleted: !isCompleted // 상태 반전
      })

      if (response.data.data) {
        setTodos(todos.map(todo => 
          todo._id === id ? response.data.data : todo
        ))
      }
    } catch (err) {
      console.error('할 일 상태 수정 중 오류 발생:', err)
      alert('할 일 상태를 변경하지 못했습니다.')
    }
  }

  // 4. 할 일 삭제 (DELETE)
  const deleteTodo = async (id) => {
    try {
      await axios.delete(`${API_URL}/${id}`)
      setTodos(todos.filter(todo => todo._id !== id))
    } catch (err) {
      console.error('할 일 삭제 중 오류 발생:', err)
      alert('할 일을 삭제하지 못했습니다.')
    }
  }

  return (
    <div className="app-container">
      <div className="todo-wrapper">
        <header className="header">
          <h1>할일 목록</h1>
          <p className="subtitle">할 일을 추가하고, 수정하고, 완료하세요</p>
        </header>
        
        <form onSubmit={addTodo} className="input-form">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="새 할 일을 입력하세요..."
            className="todo-input"
          />
          <button type="submit" className="add-button">추가</button>
        </form>

        {error && <p className="error-message">{error}</p>}
        {loading && <p className="loading-message">로딩 중...</p>}

        <ul className="todo-list">
          {todos.map((todo) => (
            <li key={todo._id} className={`todo-item ${todo.isCompleted ? 'completed' : ''}`}>
              <div className="todo-content">
                <input 
                  type="checkbox" 
                  className="todo-checkbox"
                  checked={todo.isCompleted || false}
                  onChange={() => toggleComplete(todo._id, todo.text, todo.isCompleted)}
                />
                
                {editingId === todo._id ? (
                  <input
                    type="text"
                    className="edit-input"
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                    onBlur={() => saveEdit(todo._id, todo.isCompleted)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') saveEdit(todo._id, todo.isCompleted)
                      if (e.key === 'Escape') setEditingId(null)
                    }}
                    autoFocus
                  />
                ) : (
                  <span 
                    className="todo-text"
                    onClick={() => toggleComplete(todo._id, todo.text, todo.isCompleted)}
                  >
                    {todo.text}
                  </span>
                )}
              </div>
              
              <div className="todo-actions">
                {editingId === todo._id ? (
                  <button 
                    onClick={() => saveEdit(todo._id, todo.isCompleted)}
                    className="save-button"
                  >
                    저장
                  </button>
                ) : (
                  <button 
                    onClick={() => startEditing(todo)}
                    className="edit-button"
                  >
                    수정
                  </button>
                )}
                <button 
                  onClick={() => deleteTodo(todo._id)}
                  className="delete-button"
                >
                  삭제
                </button>
              </div>
            </li>
          ))}
        </ul>

        {!loading && (
          <div className="todo-footer">
            <p>총 {todos.length}개</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default App
