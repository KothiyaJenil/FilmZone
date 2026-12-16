import { Outlet } from "react-router"

export const TheaterLayout = () => {
  return (
    <>
      <div className="navbar">navbar</div>
      <main>
        <h1>Theater layout </h1>
        <Outlet />
      </main>
      <div className="footer">footer</div>
    </>
  )
}
