import './App.css'
import Boards from './assets/components/Boards'
import DashBoard from './assets/components/DashBoard'
import CheckListPage from './assets/components/CheckListPage'
import { BrowserRouter,Route, Router, Routes } from 'react-router-dom'
import { useState } from 'react'
function App() {
  const [background, setBackground] = useState("");
  return (
   <>
   <BrowserRouter>
   <Routes>
      <Route path='/' element={<Boards setBackground={setBackground}/>} ></Route>
      <Route path='dashboard/:id' element={<DashBoard background={background}/>} ></Route>
      <Route path='checklist/:boardId/:cardId/:listId' element={<CheckListPage/>}/>
    </Routes>
    </BrowserRouter>
   </>
  )
}

export default App
