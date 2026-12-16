# PortfolioForge — Dynamic Client Portfolio Builder (MERN Stack)

Internal company web application built on the **MERN Stack** (MongoDB, Express.js, React.js, Node.js) with clean, readable **MVC + Service-Controller** layers, **Global Error Handler**, centralized `sendSuccess` JSON responder (`utils/response.js`), `express-validator` request validation, **multi-image Cloudinary upload**, live **Template Edit** panel with auto-scroll, **Company Default Template** view, and **multi-page A4 PDF generation**.

## Project Structure

```text
Portfolio/
├── backend/
│   ├── src/
│   │   ├── config/          # env, MongoDB connection, Cloudinary setup
│   │   ├── controllers/     # Thin HTTP controllers using sendSuccess()
│   │   ├── middlewares/     # Global error handler, express-validator check, Multer memory upload
│   │   ├── models/          # Category, Project (multi-image), TemplateConfig, Portfolio
│   │   ├── routes/          # Plain Express routes (get, post, put, delete)
│   │   ├── seeds/           # Auto-seed starter categories, projects & SVG assets
│   │   ├── services/        # Business logic, Cloudinary multi-upload, Puppeteer PDF generator
│   │   ├── utils/           # AppError, catchAsync, response.js (sendSuccess)
│   │   ├── validators/      # express-validator request rules
│   │   ├── app.js
│   │   └── server.js
│   └── .env
└── frontend/
    └── src/
        ├── api/             # Axios client & API service wrappers
        ├── components/      # Layout, PortfolioTemplate (isolated A4), TemplateEditorSidebar
        └── pages/           # Dashboard, Categories & Projects, Generator, Default Template, Saved Portfolios, Print View
```

## Cloudinary Setup (Required for Project Image Uploads)

Add your Cloudinary credentials in `backend/.env`:

```env
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

## Run Locally

1. Start Backend:
   ```bash
   cd backend
   npm run dev
   ```
2. Start Frontend:
   ```bash
   cd frontend
   npm run dev
   ```
3. Open `http://localhost:5173`.
