import { RouterProvider } from "react-router-dom";
import { router } from "./router";
import { PermissionNotice } from "../features/shared/PermissionNotice";
export function App() {
  return (
    <>
      <RouterProvider router={router} />
      <PermissionNotice />
    </>
  );
}
