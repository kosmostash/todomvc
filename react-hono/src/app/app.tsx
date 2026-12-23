import { Outlet } from "react-router";
import { AppProvider } from "_/app";

import "@/styles/todomvc.css";

export default function App() {
  return (
    <AppProvider>
      <Outlet />
    </AppProvider>
  );
}
