import { ApiResponse } from "../utils/ApiResponse.js";
import AsyncHandler from "../utils/AsyncHandler.js";

export const searchMovieByName = AsyncHandler(async (req, res) => {
  const { query } = req.query;

  const uri = new URL(
    "https://api.themoviedb.org/3/search/movie"
  )

  uri.searchParams.set("query", query);

  const uriResponse = await fetch(uri, {
    headers: {
      Authorization: `Bearer ${ process.env.TMDB_ACCESS_TOKEN }`
    }
  })

  const data = await uriResponse.json();


  return res.status(200).json(new ApiResponse(200, "searched movies: ", { data }))

})
