import { Outlet } from "react-router"
import MoviegoerNavbar from "../components/MoviegoerNavbar"
import MoviegoerFooter from "../components/MoviegoerFooter"

export const MoviegoerLayout = () => {
  return (
    <>
      <MoviegoerNavbar />
      <main>
        <h1>moviegoer layout </h1>
        <Outlet />
      </main>
      <MoviegoerFooter />
    </>
  )
}
