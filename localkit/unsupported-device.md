---
description: "Your PETKIT device is not supported by Localkit yet? How to get in touch and how to dump its app image over telnet so support can be added."
---

# My Device Is Not Supported

Every PetKit model needs its own implementation in Localkit. If yours is not in the [list of supported devices](./supported-devices), it can usually still be added — but only with your help, because the work starts from the device's own firmware.

## Get in Touch

Contact me before you do anything else, so we can check whether someone is already working on your model:

- **Discord:** [discord.gg/pprJVBsESd](https://discord.gg/pprJVBsESd)
- **GitHub:** open an [issue on the Localkit repository](https://github.com/dwyschka/localkit/issues/new) with the model name, its device type (shown as **Unknown Device (`<type>`)** in the Web UI) and its firmware version.
- **Email:** [support@localkit.io](mailto:support@localkit.io)

## Dump the App Partition

If you already ran [Bluetooth Provisioning](./overview/provisioning) and the device answers on telnet, you can speed things up a lot by providing a dump of its app partition. A device Localkit has no implementation for is still registered and kept online (see [Unsupported Device Types](./overview/web-ui#unsupported-device-types)), so the Telnet step of the wizard finishes as usual.

The app lives in a different place depending on the generation:

| Generation | SoC | Partition |
|---|---|---|
| Gen 1 | Ingenic | `/system` |
| Gen 2 | Axera | `/opt` |

The app image is `app.img` on that partition. Log in over telnet and start a web server that serves it on port **8080**:

```sh
# Gen 1 (Ingenic)
busybox httpd -f -p 8080 -h /system

# Gen 2 (Axera)
busybox httpd -f -p 8080 -h /opt
```

Then download the image from `http://<device-ip>:8080/app.img` in your browser, or with `curl -o app.img http://<device-ip>:8080/app.img`. The server runs in the foreground; press **Ctrl+C** once the download has finished. Run it in a telnet client, not in the wizard's **Execute Script** console, because the console waits for the command to end.

::: tip If the snippet fails
- `httpd: applet not found` — the device's busybox has no web server. Tell me in Discord or by email; there are other ways to get the file off.
- `404 Not Found` — the image lives on the other partition; stop the server and start it with the other path.
:::
