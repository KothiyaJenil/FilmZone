import { Outlet } from "react-router"

export const MainLayout = () => {
  return (
    <>
      <h1>Navbar</h1>
      <main>
        <Outlet />
      </main>
      <h1>Footer</h1>
    </>
  )
}
