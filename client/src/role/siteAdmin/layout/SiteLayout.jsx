import { Outlet } from "react-router"

export const SiteLayout = () => {
  return (
    <>
      <div className="navbar">navbar</div>
      <main>
        <h1>Site layout </h1>
        <Outlet />
      </main>
      <div className="footer">footer</div>
    </>
  )
}
