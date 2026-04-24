import { Navigate, Route, Routes } from "react-router-dom"
import { GamePlayPage } from "../pages/GamePlayPage"
import { Hub } from "../pages/Hub"
import { NotFound } from "../pages/NotFound"

export function App() {
  return (
    <Routes>
      <Route path="/" element={<Hub />} />
      <Route path="/play/:gameId" element={<GamePlayPage />} />
      <Route path="/home" element={<Navigate to="/" replace />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
