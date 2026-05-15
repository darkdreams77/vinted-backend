const express = require("express");

const router = express.Router();

const Offer = require("../models/Offer");

const limit = 5;

router.get("/offers", async (req, res) => {
  console.log("route : GET /offers");

  try {
    const { title, priceMin, priceMax, sort, page } = req.query;

    const filters = {};
    const sorting = {};
    if (title) filters.product_name = new RegExp(title, "i");

    if (priceMin || priceMax) {
      filters.product_price = {};

      if (priceMin) filters.product_price.$gte = Number(priceMin);
      if (priceMax) filters.product_price.$lte = Number(priceMax);
    }

    if (sort) sorting.product_price = sort === "price-desc" ? -1 : 1;

    const count = await Offer.countDocuments(filters);

    const skip = limit * (page - 1);

    const offers = await Offer.find(filters)
      .select("product_name product_price -_id")
      .sort(sorting)
      .limit(limit)
      .skip(skip);

    const returnedObject = {
      count,
      offers,
    };

    return res.status(200).json(returnedObject);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get("/offers/:id", async (req, res) => {
  console.log("route : GET /offers/:id");

  try {
    if (!req.params.id) {
      return res.status(400).json({ message: "Bad request" });
    }

    const offer = await Offer.findById(req.params.id).populate("owner");

    return res.status(200).json(offer);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

module.exports = router;
