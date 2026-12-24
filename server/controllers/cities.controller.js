import State from "../models/city.model.js";
import { ApiError, ApiResponse } from "../utils/ApiResponse.js";
import AsyncHandler from "../utils/AsyncHandler.js";

export const getCity = (req, res) => {
  try {

    res.status(200).json({ data: "cities data" })

  } catch (error) {
    console.log(error);

  }
}

export const addCity = AsyncHandler(async (req, res) => {
  const { state, city, isActive } = req.body;

  if (!state?.trim()) {
    throw new ApiError(400, "State name is required");
  }

  if (!Array.isArray(city) || city.length === 0) {
    throw new ApiError(400, "At least one city is required");
  }
  const formattedCities = new Map();

  for (const item of city) {
    if (
      !item ||
      typeof item.city !== "string" ||
      !item.city.trim()
    ) {
      throw new ApiError(400, "Invalid city data");
    }

    const cityName = item.city.trim();

    formattedCities.set(cityName.toLowerCase(), {
      name: cityName,
      isActive: item.isActive ?? true,
    });
  }

  const cities = [...formattedCities.values()];

  let existingState = await State.findOne({
    name: {
      $regex: `^${ state.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&") }$`,
      $options: "i",
    },
  });

  if (existingState) {
    const existingCityNames = new Set(
      existingState.cities.map((item) =>
        item.name.toLowerCase()
      )
    );

    // Check if any requested city already exists
    const availableCity = cities.find((item) =>
      existingCityNames.has(item.name.toLowerCase())
    );

    if (availableCity) {
      throw new ApiError(
        409,
        `you entered cities is already available in ${ existingState.name }`
      );
    }

    // Add cities if none already exist
    existingState.cities.push(...cities);

    await existingState.save();

    return res.status(200).json(
      new ApiResponse(
        200,
        existingState,
        "Cities added successfully"
      )
    );
  }

  const newState = await State.create({
    name: state.trim(),
    cities,
    isActive: isActive ?? true,
  });

  return res.status(201).json(
    new ApiResponse(201, newState, "State created and cities added successfully")
  );
})
