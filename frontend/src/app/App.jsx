import { RouterProvider } from "react-router";
import { router } from "../app/auth.route";
import { useAuth } from "../features/auth/hook/user.auth";
import { useEffect } from "react";

const App = () => {
  const auth = useAuth();
  useEffect(() => {
    auth.handleGetMe();
  }, []);
  return <RouterProvider router={router} />;
};

export default App;
