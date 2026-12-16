# Q-SYS HTML5 Workshop

A browser-based Q-SYS control interface built with Angular and the Q-SYS Remote Control WebSocket (QRWC) library. The workshop project demonstrates a rack-style interface, a Q-SYS Core connection, and controls for a pink-noise generator.

The matching Q-SYS design file is in [`q-sys_design_files/`](q-sys_design_files/).

## Requirements

- Node.js and npm
- A Q-SYS Core reachable from the browser running the app
- The Q-SYS design configured with a `Pink_Noise_Generator` component containing `mute` and `level` controls to use the pink-noise controls

## Get started

1. Install the project dependencies:

   ```sh
   npm install
   ```

2. Create your local environment file by copying `src/environments/environment.example.ts` to `src/environments/environment.ts`.

   PowerShell:

   ```powershell
   Copy-Item src\environments\environment.example.ts src\environments\environment.ts
   ```

   macOS/Linux:

   ```sh
   cp src/environments/environment.example.ts src/environments/environment.ts
   ```

3. Edit `src/environments/environment.ts` and set your Core connection details:

   ```ts
   export const environment = {
     qsys: {
       host: '192.168.1.100',
       apiKey: '',
     },
   };
   ```

   Set `host` to the Core's IP address or hostname. Set `apiKey` to the QRC access key if access control is enabled; otherwise, leave it empty.

4. Start the development server:

   ```sh
   npm start
   ```

5. Open [http://localhost:4200](http://localhost:4200) in a browser that can reach the Core.

## Connection settings

The app connects to the configured Core over `ws://` by default. To use secure WebSockets, set `host` to a `wss://` URL. The Core's certificate must be trusted by the browser.

You can override the Core address for a session using the `host` URL parameter, for example:

```text
http://localhost:4200/?host=192.168.1.50
```

The configured access key is not sent when `host` points to a different address than the one in `environment.ts`.

## Security

The access key in `environment.ts` is compiled into the browser application and can be read by anyone who can access it. Do not treat it as a secret, publish a build containing a real key, or expose the app on an untrusted network. Use a trusted network and secure WebSockets where appropriate.

## Useful commands

| Command | Description |
| --- | --- |
| `npm start` | Run the development server at `http://localhost:4200`. |
| `npm run build` | Create a production build in `dist/`. |
| `npm test` | Run the unit tests. |

## License

This project is distributed under the [MIT License](LICENSE).
