import { Outlet } from "react-router"
import MoviegoerNavbar from "../components/MoviegoerNavbar"
import MoviegoerFooter from "../components/MoviegoerFooter"

export const MoviegoerLayout = () => {
  return (
    <>
      <MoviegoerNavbar />
      <main>
        <Outlet />
      </main>
      <MoviegoerFooter />
    </>
  )
}
