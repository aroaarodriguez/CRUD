import { Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { NotFoundPage } from "./pages/NotFoundPage";
import { RegisterPage } from "./pages/RegisterPage";
import { ReminderDetailPage } from "./pages/ReminderDetailPage";
import { ReminderFormPage } from "./pages/ReminderFormPage";
import { ReminderListPage } from "./pages/ReminderListPage";
import { SignInPage } from "./pages/SignInPage";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/signin" element={<SignInPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route element={<ProtectedRoute />}>
          <Route index element={<ReminderListPage />} />
          <Route path="reminders/new" element={<ReminderFormPage mode="create" />} />
          <Route path="reminders/:id" element={<ReminderDetailPage />} />
          <Route path="reminders/:id/edit" element={<ReminderFormPage mode="edit" />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
