# APK de UniAccess con EAS Build

El perfil `preview` de `eas.json` genera un APK instalable para Android mediante
EAS Build. El identificador de la aplicación es `pe.edu.urp.uniaccess`.

El APK de la versión 1.0.0 ya está generado y descargado. Ver los
[enlaces del build finalizado y la entrega del proyecto](entrega-final.md).

## Preparación de la cuenta

Desde la raíz del repositorio, iniciar sesión y vincular el proyecto a la cuenta
de Expo que realizará la compilación:

```sh
npx eas-cli@latest login
npx eas-cli@latest init
```

El inicio de sesión puede pedir verificación por correo o una confirmación del
navegador. Las contraseñas y los códigos de acceso no se guardan en el repositorio.

## Variables de la compilación

En el entorno **preview** del proyecto de Expo deben existir las siete variables
públicas de la configuración local:

- `EXPO_PUBLIC_SUPABASE_URL`
- `EXPO_PUBLIC_SUPABASE_ANON_KEY`
- `EXPO_PUBLIC_FIREBASE_API_KEY`
- `EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN`
- `EXPO_PUBLIC_FIREBASE_PROJECT_ID`
- `EXPO_PUBLIC_FIREBASE_APP_ID`
- `EXPO_PUBLIC_GEMINI_MODEL`

El archivo local `.env` contiene las claves públicas del proyecto. Revisar que
solo contenga estas variables antes de transferirlas al entorno preview:

```sh
npx eas-cli@latest env:push --environment preview --path .env
```

La clave de Supabase debe ser una clave publicable/anon. No incluir una
`service_role`, credenciales de administración ni una clave privada de Gemini.
`.easignore` excluye los archivos locales de entorno y los artefactos de entrega
del archivo de código que EAS compila. EAS aporta las variables del entorno
preview al empaquetar la aplicación.

## Generar y compartir

```sh
npx eas-cli@latest build --platform android --profile preview
```

En la primera compilación, EAS puede generar el keystore de Android. Conservarlo
en la cuenta de Expo para firmar las actualizaciones posteriores de la misma app.
Cuando termine la compilación, copiar el enlace del build de Expo y comprobar que
el artefacto tiene extensión `.apk`. Ese es el enlace que corresponde al
entregable del profesor.

Instalar el APK en Android y comprobar inicio de sesión, consulta de horarios,
creación de reserva y chat de Urpito antes de la exposición.

Referencia: [APK para dispositivos Android en Expo](https://docs.expo.dev/build-reference/apk/).
