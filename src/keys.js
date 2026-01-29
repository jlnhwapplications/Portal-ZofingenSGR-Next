const UrlApi = `${process.env.NEXT_PUBLIC_API_URL}`
const RecaptchaKey = `${process.env.NEXT_PUBLIC_RECAPTCHA}`
const UnidadDeNegocio = `${process.env.NEXT_PUBLIC_UNIDADNEGOCIO}`
const authMail = `${process.env.NEXT_PUBLIC_CORREO}`
const authPass = `${process.env.NEXT_PUBLIC_CORREO_CLAVE}$`
//LOCALHOST
// const RecaptchaKey = "6LeALiAcAAAAABv5WAeRHUmaf5GfqNSBYn8wTKON"; 

//ONBOARDING
const onboardingHabilitado = true
const referidorOnboarding = true
const lufeHabilitado = false
const DireccionOnbHabilitado = false
const LineaDeCreditoHabilitado = false
const ObservacionesHabilitado = false //Datos Adicionales
const documentacionLufeYParametrizada = false
//MI PERFIL
const readOnlyDatos = false
//LINK ALYC
const linkAlycHabilitado = false
const linkAlyc = "https://www.google.com/"
const textoLinkAlyc = "Accede a nuestro portal alyc haciendo click"
const linkAlycHabilitadoDos = true
const linkAlycDos = "https://www.google.com/"
const textoLinkAlycDos = "Accede a nuestro portal alyc haciendo click"
//CLIENTE Y VERSION
const cliente = "EvolucionSGR"
const Version = "1.0.11"

export { RecaptchaKey, UnidadDeNegocio, UrlApi, authMail, 
    authPass, onboardingHabilitado, readOnlyDatos, referidorOnboarding, lufeHabilitado, DireccionOnbHabilitado, LineaDeCreditoHabilitado,
    linkAlycHabilitado, linkAlyc, textoLinkAlyc, documentacionLufeYParametrizada, cliente, linkAlycHabilitadoDos, linkAlycDos, textoLinkAlycDos, Version, ObservacionesHabilitado };   
