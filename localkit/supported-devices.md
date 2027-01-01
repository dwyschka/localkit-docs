---
title: "Supported PETKIT Devices"
description: "Which PETKIT feeders, litter boxes and water fountains run locally with Localkit, what each supports and how it is declouded."
---

# Supported Devices

Currently, a growing set of Petkit devices is supported. Each device requires a separate implementation.

::: info
ESP32-based devices support firmware updates over the air (OTA). Embedded Linux devices (Ingenic/Axera) do not support OTA — they are declouded over telnet (Yumshare Solo Gen 1 and Gen 2, Yumshare Dual Gen2, Purobot Crystal, Purobot Max, Purobot Ultra, Eversweet Ultra). Serial access is only the fallback if that fails.

Every model is set up through **Provisioning** in the Web UI: the device gets its WiFi credentials and this server's address over Bluetooth, and the answer to its heartbeat starts the built-in `telnetd`. See each device page for its install script.

Camera models get a **panel live view** in the device edit page — WebRTC first where the camera offers it, with an MPEG-TS fallback — and a **Hold to talk** button where the camera has a loudspeaker. The embedded Linux models can update their Localkit installer from the device page's **Update** button, and Localkit announces new Localkit and installer versions behind the bell in the panel. See [Live View](./overview/media#live-view) and [Updates](./overview/web-ui#updates).
:::

::: tip No casing has to be opened for the telnet models
The telnet models above are set up with **[Bluetooth Provisioning](./overview/provisioning)** straight from the panel: the device gets your WiFi credentials and this server's address over Bluetooth, and Localkit starts its built-in telnetd for you, so you only log in over telnet and run the install script. See [Yumshare Solo](./devices/yumshare-solo#physical-access) for the one model where serial access is still documented as the fallback.
:::

## PETKIT Pura Max (ESP32)

![Petkit Pura Max](./public/petkit-pura-max.webp)

Automatic self-cleaning litter box with odor control and K3 spray integration.

Supported:
- ✅ Auto and manual cleaning cycles
- ✅ Maintenance mode
- ✅ K3 odor spray (link/unlink, manual trigger)
- ✅ Litter weight, fill level, and usage monitoring
- ✅ N50 deodorizer filter tracking
- ✅ Do-not-disturb scheduling
- ✅ Kitten protection mode
- ✅ Error reporting
- ✅ IP address, learned from the broker
- ✅ Bluetooth Proxy

[Full documentation →](./devices/pura-max)

---

## PETKIT Fresh Element Solo (ESP32)

![Petkit Fresh Element Solo](./public/petkit-elements-solo.png)

Automatic pet feeder with portion control and feeding schedules.

Supported:
- ✅ Manual feed trigger
- ✅ Feeding schedules
- ✅ Food level warning
- ✅ Editable calibration factor
- ✅ Desiccant tracking
- ✅ Feed sound, indicator light, and child lock
- ✅ IP address, learned from the broker
- ✅ Bluetooth Proxy

[Full documentation →](./devices/fresh-element-solo)

---

## PETKIT Fresh Element 3 (ESP32)

![Petkit Fresh Element 3](./public/fresh-element-3.png)

::: warning BETA
The integration of this device is currently in beta. Please report any issues you encounter on GitHub.
:::

Automatic pet feeder with portion control and feeding schedules.

Supported:
- ✅ Manual feed trigger
- ✅ Feeding schedules
- ✅ Food level warning (with a **Food Level** sensor and a `food_low` state)
- ✅ Bowl weight sensor
- ✅ Desiccant tracking
- ✅ Child lock
- ✅ Feed sound prompt
- ✅ IP address, learned from the broker
- ✅ Bluetooth Proxy

[Full documentation →](./devices/fresh-element-3)

---

## PETKIT Yumshare Dual Gen2 (Axera / Embedded Linux)

::: warning
No OTA support. To enable local control, access the device over telnet — no soldering or opening the device required.
:::

Automatic dual-hopper pet feeder with a built-in camera, microphone, and AI-based pet and eating detection. Each feeding can mix food from both hoppers independently.

Supported:
- ✅ Manual feed trigger with per-hopper amounts
- ✅ Home Assistant feed buttons for each hopper
- ✅ Feeding schedules with per-hopper amounts
- ✅ Per-hopper calibration factors
- ✅ Camera, microphone, night vision
- ✅ Panel live view over WebRTC with MPEG-TS fallback, push-to-talk, installer update from the panel
- ✅ Motion, pet visit, and eating detection
- ✅ Volume control
- ✅ Desiccant tracking
- ✅ Pet recognition (discern)
- ✅ Bluetooth Proxy

[Full documentation →](./devices/yumshare-dual2)

---

## PETKIT Yumshare Solo (Ingenic / Embedded Linux)

![Petkit Yumshare Solo](./public/yumshare-solo.png)

::: warning
No OTA support. To enable local control, provision the device over Bluetooth and run the install script over telnet — the device does not have to be opened or soldered. Serial access remains the fallback if the device cannot be provisioned.
:::

Automatic pet feeder with a built-in camera, motion detection, and AI-based pet and eating detection.

Supported:
- ✅ Manual feed trigger
- ✅ Feeding schedules
- ✅ Camera, microphone, night vision
- ✅ Panel live view over WebRTC with MPEG-TS fallback, push-to-talk, installer update from the panel
- ✅ Motion, pet visit, and eating detection
- ✅ Adjustable detection sensitivity
- ✅ Volume control
- ✅ Editable calibration factor
- ✅ Desiccant tracking
- ✅ Bluetooth Proxy

[Full documentation →](./devices/yumshare-solo)

---

## PETKIT Yumshare Solo Gen 2 (Axera / Embedded Linux)

::: warning
No OTA support. To enable local control, provision the device over Bluetooth and run the `d4h2` install script over telnet — no soldering or opening the device required.
:::

Second generation of the Yumshare Solo camera feeder on an Axera AX620Q SoC, with a built-in camera, microphone, and AI-based pet and eating detection. Localkit recognises it automatically from the Gen 2 sign-up and switches to the `d4h2` installer.

Supported:
- ✅ Manual feed trigger
- ✅ Feeding schedules
- ✅ Camera, microphone, night vision
- ✅ Panel live view over WebRTC with MPEG-TS fallback, push-to-talk, installer update from the panel
- ✅ Motion, pet visit, and eating detection
- ✅ Move and pet tracking
- ✅ Vomit detection and time-lapse video
- ✅ Adjustable detection sensitivity and tracker settings
- ✅ Volume control
- ✅ Editable calibration factor
- ✅ Desiccant tracking
- ✅ Bluetooth Proxy

[Full documentation →](./devices/yumshare-solo2)

---

## PETKIT Purobot Crystal (Ingenic / Embedded Linux)

::: warning
No OTA support. To enable local control, access the device over telnet — no soldering or opening the device required.
:::

Self-cleaning litter box for crystal litter with a built-in camera, deodorizing spray unit, and health monitoring features (urine pH detection, occult blood detection).

Supported:
- ✅ Automatic and manual cleaning cycles
- ✅ Deodorizing spray (auto, deep, manual)
- ✅ Lightning (UV) cleaning
- ✅ Litter leveling
- ✅ N60 deodorant crystal and cardboard tray tracking
- ✅ Kitten protection mode
- ✅ Camera and pet visit detection
- ✅ Panel live view over WebRTC with MPEG-TS fallback, installer update from the panel
- ✅ Health monitoring (urine pH, occult blood, loose stool recognition)
- ✅ Bluetooth Proxy

[Full documentation →](./devices/purobot-crystal)

---

## PETKIT Purobot Max (Ingenic / Embedded Linux)

::: warning
No OTA support. To enable local control, access the device over telnet — no soldering or opening the device required.
:::

Self-cleaning litter box with a built-in camera, the N50 purifying-liquid spray module, and the N60 deodorizer cartridge. Distinct from the Purobot Crystal: it has the spray module, and its camera is cloud/P2P based, so there is no live stream and no snapshots.

Supported:
- ✅ Automatic and manual cleaning cycles, with pause/resume/terminate
- ✅ Litter dumping, smoothing, recovering, and calibration
- ✅ Maintenance mode
- ✅ N50 spray module (auto, deep, scheduled)
- ✅ N60 cartridge tracking
- ✅ Light unit (start/stop)
- ✅ Litter weight, fill level, and usage monitoring
- ✅ Kitten protection mode
- ✅ Camera and microphone settings, night vision, timestamp overlay
- ✅ Installer update from the panel
- ✅ Motion, pet appearance, and toilet-use detection
- ✅ pH detection
- ✅ Speech settings and do-not-disturb periods
- ✅ Child lock
- ✅ Bluetooth Proxy

[Full documentation →](./devices/purobot-max)

---

## PETKIT Purobot Ultra (Ingenic / Embedded Linux)

::: warning
No OTA support. To enable local control, access the device over telnet — no soldering or opening the device required.
:::

Self-cleaning litter box with a built-in camera, a **waste-packaging unit** with NFC bag authentication, a **sealing door**, and a **pan motor**. Derived from the Purobot Crystal and using the same protocol, but it has no N60 cartridge, no liner, and no spray unit — it packages the waste and seals the door instead.

Supported:
- ✅ Automatic and manual cleaning cycles, with pause/resume/terminate
- ✅ Litter leveling and recovering (pan motor back to its parked position)
- ✅ Waste-packaging unit (pack a bag, with NFC bag authentication)
- ✅ Sealing door toggle
- ✅ Lightning (UV) light unit (start/stop)
- ✅ Desiccant tracking
- ✅ Camera: live RTSP stream, WebRTC live view with fallback, push-to-talk, and pan control
- ✅ Camera and microphone settings, night vision, timestamp overlay
- ✅ Installer update from the panel
- ✅ Motion, pet appearance, wander, and toilet-use detection
- ✅ Pet recognition (discern)
- ✅ pH detection and loose stool mode
- ✅ Speech settings and do-not-disturb periods
- ✅ Child lock and home mode overrides
- ✅ Bluetooth Proxy

[Full documentation →](./devices/purobot-ultra)

---

## PETKIT Eversweet Ultra (Ingenic / Embedded Linux)

::: warning
No OTA support. To enable local control, access the device over telnet — no soldering or opening the device required.
:::

Smart water fountain with a built-in camera, automatic water change (drain & refill), heater, clean and waste water tanks, and a replaceable filter cube.

Supported:
- ✅ Fountain flow modes (off, continuous, interval, sensor)
- ✅ Heater with target temperature
- ✅ Automatic drain & refill / drain & flush cycles
- ✅ Deep clean and disinfect cycles
- ✅ Cube (filter) consumable tracking
- ✅ Camera and live stream
- ✅ Panel live view over WebRTC with MPEG-TS fallback, push-to-talk, installer update from the panel
- ✅ Pet appearance and drinking detection with pet recognition (discern)
- ✅ Water tank monitoring with alerts
- ✅ Bluetooth Proxy

[Full documentation →](./devices/eversweet-ultra)

---

## Bluetooth Devices

The following BLE devices are supported via a Bluetooth proxy (e.g. a Pura Max or any other WiFi device):

- [Petkit W5](./bluetooth-devices/w5) — smart water fountain, now with full control (power, mode, filter reset)
- [Petkit K3](./bluetooth-devices/k3) — odor spray, linkable to the Pura Max for automatic post-clean triggers


---

## Your Device Is Missing?

See [My Device Is Not Supported](./unsupported-device) for how to get in touch and how to dump the device's app partition.
