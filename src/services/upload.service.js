import { toFile } from "@imagekit/nodejs";
import imageKit from "../config/imagekit.js";
import { AppError } from "../errors/app.error.js";

class UploadService {
    async uploadImage(buffer, fileName, folder = '/general') {
        try {
            return await imageKit.files.upload({
                file: await toFile(buffer, fileName),
                fileName,
                folder
            })
        } catch (err) {
            throw new AppError('Error in uploading file', 500)
        }
    }

    async deleteImage(fileId) {
        if (!fileId) return
        await imageKit.files.delete(fileId)
    }
}

export default new UploadService()
