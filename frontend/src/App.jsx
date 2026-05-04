import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import "./App.css";
import Auth      from "./pages/Auth.jsx";
import Chat      from "./pages/Chat.jsx";
import Landing   from "./pages/Landing.jsx";
import Frequency from "./pages/Frequency.jsx";
import Flowchart from "./pages/Flowchart.jsx";
import Dashboard from "./pages/Dashboard.jsx";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/"          element={<Landing />} />
        <Route path="/login"     element={<Auth />} />
        <Route path="/signup"    element={<Auth />} />
        <Route path="/chat"      element={<Chat />} />
        <Route path="/frequency" element={<Frequency />} />
        <Route path="/flowchart" element={<Flowchart />} />
        <Route path="/dashboard" element={<Dashboard />} />
      </Routes>
    </Router>
  );
}

export default App;
