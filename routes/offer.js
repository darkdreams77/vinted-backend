const express = require("express");
const fileUpload = require("express-fileupload");
const cloudinary = require("cloudinary").v2;

const User = require("../models/User");
const Offer = require("../models/Offer");

const isAuthenticated = require("../middlewares/isAuthenticated");
const convertToBase64 = require("../utils/convertToBase64");

const router = express.Router();

// const limit = 20;

router.post(
  "/offer/publish",
  isAuthenticated,
  fileUpload(),
  async (req, res) => {
    console.log("route : POST /offer/publish");

    try {
      const {
        title,
        description,
        price,
        condition,
        city,
        brand,
        size,
        color,
        payment,
      } = req.body;

      const publishedOffer = new Offer({
        product_name: title,
        product_description: description,
        product_price: price,
        product_details: [
          {
            MARQUE: brand,
          },
          {
            TAILLE: size,
          },
          {
            ÉTAT: condition,
          },
          {
            COULEUR: color,
          },
          {
            EMPLACEMENT: city,
          },
          {
            "MODE DE PAIEMENT": payment,
          },
        ],
        owner: req.user,
      });

      const convertedPicture = convertToBase64(req.files.picture);
      const uploadResult = await cloudinary.uploader.upload(convertedPicture, {
        asset_folder: `/vinted/offers/${publishedOffer.id}`,
      });

      publishedOffer.product_image = uploadResult;

      await publishedOffer.save();

      res.status(200).json(publishedOffer);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  },
);

router.put(
  "/offer/edit/:id",
  isAuthenticated,
  fileUpload(),
  async (req, res) => {
    console.log("route : PUT /offer/edit/:id");

    try {
      if (!req.params.id) {
        return res.status(400).json({ message: "Bad request" });
      }

      const offerToEdit = await Offer.findById(req.params.id);

      if (!offerToEdit) {
        return res.status(400).json({ message: "Offer does not exist" });
      }

      const {
        title,
        description,
        price,
        condition,
        city,
        brand,
        size,
        color,
        payment,
      } = req.body;

      if (title) offerToEdit.product_name = title;
      if (description) offerToEdit.product_description = description;
      if (price) offerToEdit.product_price = price;
      if (condition) offerToEdit.product_details["ÉTAT"] = condition;
      if (brand) offerToEdit.product_details["MARQUE"] = brand;
      if (size) offerToEdit.product_details["TAILLE"] = size;
      if (color) offerToEdit.product_details["COULEUR"] = color;
      if (city) offerToEdit.product_details["EMPLACEMENT"] = city;
      if (payment) offerToEdit.product_details["MODE DE PAIEMENT"] = payment;

      if (req.files.picture) {
        const convertedPicture = convertToBase64(req.files.picture);
        const uploadResult = await cloudinary.uploader.upload(
          convertedPicture,
          {
            asset_folder: `/vinted/offers/${offerToEdit.id}`,
          },
        );

        offerToEdit.product_image = uploadResult;
      }

      await offerToEdit.save();

      return res.status(200).json({ message: "Offer successfully edited" });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  },
);

router.delete("/offer/delete/:id", isAuthenticated, async (req, res) => {
  console.log("route : DELETE /offer/delete/:id");

  try {
    if (!req.params.id) {
      return res.status(400).json({ message: "Bad request" });
    }

    const offerToDelete = await Offer.findByIdAndDelete(req.params.id);

    if (!offerToDelete) {
      return res.status(400).json({ message: "Offer does not exist" });
    }

    const {
      product_image: { public_id },
    } = offerToDelete;

    await cloudinary.uploader.destroy(public_id);
    await cloudinary.api.delete_folder(`/vinted/offers/${offerToDelete.id}`);

    res.status(200).json({ message: "Offer successfully deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get("/offers", async (req, res) => {
  console.log("route : GET /offers");

  try {
    const { title, priceMin, priceMax, sort, page, limit } = req.query;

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
      .populate("owner")
      // .select("product_name product_price -_id")
      .sort(sorting)
      .limit(limit)
      .skip(skip);

    const resultResponse = {
      count,
      offers,
    };

    return res.status(200).json(resultResponse);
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
