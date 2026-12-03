import authRegister from './auth/register.js'
import authLogin from './auth/login.js'
import getPets from './pets/get-pets.js'
import getPet from './pets/get-pet.js'
import createPet from './pets/create-pet.js'
import uploadPhoto from './pets/upload-photo.js'
import adoptPet from './pets/adopt-pet.js'
import approveAdoption from './adoptions/approve-adoption.js'
import getAdoptions from './adoptions/get-adoptions.js'

export const openApiRoutes = [
    authRegister,
    authLogin,
    getPets,
    getPet,
    createPet,
    uploadPhoto,
    adoptPet,
    getAdoptions,
    approveAdoption
]
