import { Outlet } from "react-router"
import MoviegoerNavbar from "../components/MoviegoerNavbar"
import MoviegoerFooter from "../components/MoviegoerFooter"
import ThemeToggle from "../../../common/components/ThemeToggle"

export const MoviegoerLayout = () => {
  return (
    <>
      <MoviegoerNavbar />
      <main>
        <h1>moviegoer layout </h1>
        <ThemeToggle/>
        <Outlet />
      </main>
      <MoviegoerFooter />
    </>
  )
}
