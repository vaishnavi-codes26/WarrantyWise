# WarrantyWise – Product Warranty Management System

WarrantyWise is a MERN stack web application that helps users manage their product warranties in one place. Users can add, view, update, delete, and search products while tracking warranty expiry dates.

## Features

- Add new products with purchase and warranty details.
- View all saved products.
- Edit existing product information.
- Delete products.
- Search products by name or brand.
- Dashboard displaying total products, active warranties, expiring soon warranties, and expired warranties.
- Automatically calculate warranty status based on expiry dates.
- Store product information in MongoDB Atlas.
- Data remains available after refreshing the page.

## Technology Stack

**Frontend**
- React.js
- Vite
- CSS
- JavaScript

**Backend**
- Node.js
- Express.js

**Database**
- MongoDB Atlas
- Mongoose

**Development Tools**
- Visual Studio Code
- CodeZero AI IDE
- Git and GitHub

## Project Structure

```text
WarrantyWise/
├── client/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   └── package.json
│
├── server/
│   ├── models/
│   │   └── Product.js
│   ├── routes/
│   │   └── productRoutes.js
│   ├── server.js
│   ├── package.json
│   └── .gitignore
│
└── README.md
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/vaishnavi-codes26/WarrantyWise.git
cd WarrantyWise
```

### 2. Start the backend

```bash
cd server
npm install
```

Create a `.env` file inside the server folder:

```env
MONGO_URI=your_mongodb_connection_string
PORT=5000
```

Start the backend:

```bash
npm run dev
```

### 3. Start the frontend

Open another terminal:

```bash
cd client
npm install
npm run dev
```

Open the local URL displayed by Vite in your browser.

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /api/products | Fetch all products |
| POST | /api/products | Add a product |
| PUT | /api/products/:id | Update a product |
| DELETE | /api/products/:id | Delete a product |

## Testing

The following features were manually tested:

- Adding products.
- Editing product details.
- Deleting products.
- Searching products.
- Checking warranty statuses.
- Verifying data persistence after refreshing the page.
- Connecting the React frontend with the Express backend and MongoDB Atlas.

## AI Tool Usage

CodeZero AI IDE was used during development to support:

1. Understanding the project architecture and folder structure.
2. Reviewing the code for bugs, security issues, and missing validations.
3. Understanding the frontend, backend, and database communication.

AI-generated suggestions were reviewed as part of the development process.

## Current Limitations

- User authentication is not implemented.
- Automatic email and push notifications are not implemented.
- Warranty reminders are currently displayed through dashboard status.

## Author

**Vaishnavi**

GitHub: [vaishnavi-codes26](https://github.com/vaishnavi-codes26)