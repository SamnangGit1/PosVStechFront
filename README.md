# API configuration

Set the backend origin in the root `.env` file when it is not available at the same host's port `8080`:

```env
VITE_API_BASE_URL=http://localhost:8080
```

All API and image requests use this shared setting. Without it, the web app uses the host name from the browser and port `8080`, so other devices on the same Wi-Fi can use the API running on the POS server. Restart the Vite dev server after changing it. Vite variables are included in the client bundle and must not contain secrets.

## Run the web app in Docker

Build and publish the frontend container from this folder:

```powershell
docker build --build-arg VITE_API_BASE_URL=http://192.168.18.249:8080 -t minipos-web .
docker run -d --name minipos-web --restart unless-stopped -p 80:80 minipos-web
```

Other devices on the same Wi-Fi can open `http://<POS-server-LAN-IP>/`. If the API uses a different host or port, build with `--build-arg VITE_API_BASE_URL=http://<API-host>:<API-port>`. The API must also be running and reachable from those devices.

For development, `npm run dev -- --host 0.0.0.0` makes Vite reachable from the local network.

# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
