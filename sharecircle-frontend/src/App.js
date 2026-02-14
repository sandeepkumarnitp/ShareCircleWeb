import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import AddResource from "./pages/AddResource";
import MyResources from "./pages/MyResources";
import MyRequests from "./pages/MyRequests";
import ResourceDetail from "./pages/ResourceDetail";
import PrivateRoute from "./utils/PrivateRoute";
import AuthProvider from "./context/AuthContext";
import { ToastProvider } from "./context/ToastContext";

function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter>
          <Navbar />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            <Route
              path="/add"
              element={
                <PrivateRoute>
                  <AddResource />
                </PrivateRoute>
              }
            />

            <Route
              path="/my"
              element={
                <PrivateRoute>
                  <MyResources />
                </PrivateRoute>
              }
            />

            <Route
              path="/requests"
              element={
                <PrivateRoute>
                  <MyRequests />
                </PrivateRoute>
              }
            />
            <Route path="/resource/:id" element={<ResourceDetail />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  );
}

export default App;
