"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const multer_1 = __importDefault(require("multer"));
const auth_middleware_js_1 = require("../middlewares/auth.middleware.js");
const file_controller_js_1 = require("../controllers/file.controller.js");
// Configure multer for file uploads
const upload = (0, multer_1.default)({
    storage: multer_1.default.memoryStorage(),
    limits: {
        fileSize: 100 * 1024 * 1024, // 100MB limit
    },
    fileFilter: (req, file, cb) => {
        // Allow all file types for forensic purposes
        cb(null, true);
    }
});
const router = express_1.default.Router();
// All routes require authentication
router.use(auth_middleware_js_1.auth);
// File upload route
router.post('/upload', upload.single('file'), file_controller_js_1.uploadFile);
// File download route
router.get('/download/:fileId', file_controller_js_1.downloadFile);
// File verification route
router.get('/verify/:fileId', file_controller_js_1.verifyFile);
// Get file metadata
router.get('/metadata/:fileId', file_controller_js_1.getFileMetadata);
// List user's files
router.get('/list', file_controller_js_1.listFiles);
// Delete file
router.delete('/delete/:fileId', file_controller_js_1.deleteFile);
exports.default = router;
//# sourceMappingURL=file.routes.js.map