import State from "../models/city.model.js";
import { ApiError, ApiResponse } from "../utils/ApiResponse.js";
import AsyncHandler from "../utils/AsyncHandler.js";

export const getCity = AsyncHandler(async (req, res) => {
  const cities = await State.find()
    .select("_id name cities._id cities.name")
    .sort({ name: 1 })
    .lean()

  return res.status(200).json(new ApiResponse(200, "Cities fetched successfully", cities))
})



export const addCity = AsyncHandler(async (req, res) => {
  const { state, city } = req.body;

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


    const alreadyAvailableCities = cities.filter((item) =>
      existingCityNames.has(item.name.toLowerCase())
    );

    const newCities = cities.filter(
      (item) => !existingCityNames.has(item.name.toLowerCase())
    );


    if (newCities.length > 0) {
      existingState.cities.push(...newCities);
      await existingState.save();
    }

    return res.status(200).json(
      new ApiResponse(
        200,
        newCities.length > 0
          ? "Cities added successfully"
          : "All entered cities are already available",
        {
          state: existingState,
          addedCities: newCities,
          alreadyAvailableCities,
        },
      )
    );
  }

  const newState = await State.create({
    name: state.trim(),
    cities,
  });

  return res.status(201).json(
    new ApiResponse(201, "State created and cities added successfully", newState)
  );
})


export const updateCity = AsyncHandler(async (req, res) => {
  const { stateId, cityId } = req.params;
  const { state: newStateName, city: newCityName } = req.body;

  if (!stateId || !cityId) {
    throw new ApiError(400, "State ID and City ID are required");
  }

  if (
    typeof newStateName !== "string" ||
    !newStateName.trim() ||
    typeof newCityName !== "string" ||
    !newCityName.trim()
  ) {
    throw new ApiError(400, "State name and city name are required");
  }

  const stateName = newStateName.trim();
  const cityName = newCityName.trim();

  const existingState = await State.findById(stateId);

  if (!existingState) {
    throw new ApiError(404, "State not found");
  }

  const existingCity = existingState.cities.id(cityId);

  if (!existingCity) {
    throw new ApiError(404, "City not found");
  }

  const duplicateState = await State.findOne({
    _id: { $ne: stateId },
    name: {
      $regex: `^${ stateName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") }$`,
      $options: "i",
    },
  });

  if (duplicateState) {
    throw new ApiError(409, `${ stateName } state is already available`);
  }

  const duplicateCity = existingState.cities.find(
    (item) =>
      item._id.toString() !== cityId &&
      item.name.toLowerCase() === cityName.toLowerCase()
  );

  if (duplicateCity) {
    throw new ApiError(
      409,
      `${ cityName } city is already available in ${ stateName }`
    );
  }

  existingState.name = stateName;
  existingCity.name = cityName;

  await existingState.save();

  return res.status(200).json(
    new ApiResponse(
      200,
      "State and city updated successfully",
      {
        _id: existingState._id,
        name: existingState.name,
        city: {
          _id: existingCity._id,
          name: existingCity.name,
        },
      },
    )
  );
});
