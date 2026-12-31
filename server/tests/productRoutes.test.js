
const express = require("express");
const request = require("supertest");

jest.mock("../models/Product", () => {
  const Product = jest.fn();

  Product.find = jest.fn();
  Product.findByIdAndUpdate = jest.fn();
  Product.findByIdAndDelete = jest.fn();

  return Product;
});

const Product = require("../models/Product");
const productRoutes = require("../routes/productRoutes");

const app = express();
app.use(express.json());
app.use("/api/products", productRoutes);

describe("WarrantyWise Product API", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("GET should return all products", async () => {
    const products = [
      {
        _id: "123",
        productName: "Samsung Refrigerator",
        brand: "Samsung",
        warrantyPeriod: 2
      }
    ];

    Product.find.mockReturnValue({
      sort: jest.fn().mockResolvedValue(products)
    });

    const response = await request(app).get("/api/products");

    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(1);
    expect(response.body[0].productName).toBe("Samsung Refrigerator");
  });

  test("POST should add a product", async () => {
    const productData = {
      productName: "Laptop",
      brand: "Dell",
      purchaseDate: "2026-01-01",
      warrantyPeriod: 2,
      expiryDate: "2028-01-01"
    };

    Product.mockImplementationOnce(() => ({
      save: jest.fn().mockResolvedValue({
        _id: "456",
        ...productData
      })
    }));

    const response = await request(app)
      .post("/api/products")
      .send(productData);

    expect(response.status).toBe(201);
    expect(response.body.productName).toBe("Laptop");
  });

  test("PUT should update a product", async () => {
    const updatedProduct = {
      _id: "123",
      productName: "Updated Laptop",
      brand: "Dell"
    };

    Product.findByIdAndUpdate.mockResolvedValue(updatedProduct);

    const response = await request(app)
      .put("/api/products/123")
      .send({ productName: "Updated Laptop" });

    expect(response.status).toBe(200);
    expect(response.body.productName).toBe("Updated Laptop");
  });

  test("DELETE should delete a product", async () => {
    Product.findByIdAndDelete.mockResolvedValue({
      _id: "123"
    });

    const response = await request(app).delete("/api/products/123");

    expect(response.status).toBe(200);
    expect(response.body.message).toBe("Product deleted successfully");
  });
});

