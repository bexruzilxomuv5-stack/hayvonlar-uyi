import { OpenApiGeneratorV3, OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import { openApiRoutes } from "../docs/index.js";

const registry = new OpenAPIRegistry()
openApiRoutes.forEach((route) => registry.registerPath(route))
registry.registerComponent('securitySchemes', 'bearerAuth', {
    type: 'http',
    scheme: 'bearer',
    bearerFormat: 'JWT'
})

const generator = new OpenApiGeneratorV3(registry.definitions)

export const swaggerSpec = generator.generateDocument({
    openapi: '3.0.0',
    info: {
        title: 'Pet Adoption Platform API',
        version: '1.0.0',
        description: "Uy hayvonlarini asrab olish platformasi: e'lonlar, so'rovlar, rasm yuklash, tasdiqlash xati"
    },
    servers: [
        // nisbiy manzil: lokalda ham, internetdagi domenda ham o'zi ishlaydi
        { url: '/', description: 'Joriy server' }
    ],
    tags: [
        { name: 'Auth', description: "Ro'yxatdan o'tish va kirish" },
        { name: 'Pets', description: "Hayvonlar e'lonlari" },
        { name: 'Adoptions', description: "Asrab olish so'rovlari" }
    ]
})
