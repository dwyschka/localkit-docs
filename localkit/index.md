---
# https://vitepress.dev/reference/default-theme-home-page
layout: home
title: "Localkit: Run PETKIT Feeders & Litter Boxes Locally"
titleTemplate: false
description: "Localkit is a free, open-source server for PETKIT feeders, litter boxes and fountains: local control, Home Assistant via MQTT, camera live view. No cloud."

hero:
  name: "Localkit"
  text: " Run your PETKIT devices without the cloud"
  tagline: A self-hosted server for PETKIT feeders, litter boxes and water fountains. Local control, Home Assistant over MQTT and camera live view, on your own network and without a PETKIT account.
  image:
    src: /logo.svg
    alt: Localkit
    width: 320
    height: 320
  actions:
    - theme: brand
      text: Quick Start
      link: /overview/quick-start
    - theme: alt
      text: Supported Devices
      link: /supported-devices

features:
  - icon: 🏠
    title: Local Control
    details: Your Petkit devices talk to Localkit on your own network — no cloud, no PetKit account, no external servers.
  - icon: 📶
    title: Set up without the app
    details: Add a factory-fresh device over Bluetooth, straight from the browser — WiFi, server and timezone, without the PetKit app or redirecting the PETKIT API. It turns on telnet too, so nothing has to be opened.
    link: /overview/provisioning
    linkText: Bluetooth Provisioning
  - icon: 🎥
    title: Live view and talk back
    details: Watch your cameras over WebRTC with barely any delay, right in the panel, and hold a button to talk through the device's loudspeaker.
    link: /overview/media#live-view
    linkText: Live View
  - icon: 🔌
    title: Works without internet
    details: Not just cloud-free — offline. Everything the panel needs, down to the video player, ships with Localkit.
  - icon: 🏡
    title: Home Assistant Integration
    details: Discovered automatically over MQTT. Every device state and control shows up as a native entity.
    link: /overview/homeassistant
    linkText: Home Assistant
  - icon: 🐾
    title: Activity & Media
    details: Pet recognition and activity timelines. Recordings stay with you — in the bundled storage, a local folder or any S3-compatible service.
    link: /overview/media
    linkText: Media & Object Storage
  - icon: ⬆️
    title: Updates in one click
    details: Declouding and OTA, camera installer updates with their live output, and a note in the panel when a new version is out. Nothing installs itself.
    link: /overview/web-ui#updates
    linkText: Updates
  - icon: 🧩
    title: More than WiFi devices
    details: Bluetooth devices like the W5 fountain and the K3 odor spray come along, and a model Localkit does not know yet still stays off the cloud.
    link: /supported-devices
    linkText: Supported Devices
---

## What is Localkit?

Localkit is a free, open-source, self-hosted server that replaces the PETKIT cloud on your own network. PETKIT feeders, litter boxes and water fountains connect to Localkit instead of PETKIT's servers, so they keep working without internet and without a PETKIT account. It runs with Docker Compose and publishes every device to Home Assistant over MQTT discovery.

## How it works

The [Quick Start](/overview/quick-start) walks through it in six steps.

1. **Install the server.** Localkit, the Localkit Broker and the bundled object storage run as three containers with [Docker Compose](/overview/installation).
2. **Point your devices at it.** Set up a factory-fresh device [over Bluetooth from the browser](/overview/provisioning), or redirect the PETKIT cloud domains with your own [DNS server](/overview/dns).
3. **Install the Localkit firmware.** ESP32 models get it by OTA, the camera models over telnet after provisioning. No opening the device and no soldering.
4. **Use it.** Control and watch your devices in the [web panel](/overview/web-ui), or in [Home Assistant](/overview/homeassistant), where every state and control shows up as a native entity.

## Which PETKIT devices does Localkit support?

- **Litter boxes:** [Pura Max](/devices/pura-max), [Purobot Crystal](/devices/purobot-crystal), [Purobot Max (Beta)](/devices/purobot-max), [Purobot Ultra (Beta)](/devices/purobot-ultra)
- **Feeders:** [Fresh Element 3 (Beta)](/devices/fresh-element-3), [Fresh Element Solo](/devices/fresh-element-solo), [Yumshare Dual (Gen 2)](/devices/yumshare-dual2), [Yumshare Solo (Gen 1)](/devices/yumshare-solo), [Yumshare Solo (Gen 2)](/devices/yumshare-solo2)
- **Water fountains:** [Eversweet Ultra](/devices/eversweet-ultra), and the [W5 fountain](/bluetooth-devices/w5) over Bluetooth
- **Bluetooth accessories:** the [K3 odor spray](/bluetooth-devices/k3), reached through a nearby PETKIT device

What each model supports is on [Supported Devices](/supported-devices). Is your model missing? See [My Device Is Not Supported](/unsupported-device).

## Localkit or a cloud integration?

The PETKIT integrations for Home Assistant in HACS talk to the PETKIT cloud and need your PETKIT account. Localkit takes the cloud out of the loop: your devices only ever talk to a server on your own network. [Localkit compared with the alternatives →](/compare)

## The project

Localkit is free and open source under the [AGPL-3.0](https://github.com/dwyschka/localkit/blob/main/LICENSE), and stays free. It is written and maintained by [Daniel Wyschka](https://github.com/dwyschka) with help from the [contributors](/overview/credits); more [about the project](/about). The source code is on [GitHub](https://github.com/dwyschka/localkit), releases are listed in the [changelog](/overview/changelog), and questions go to [Discord](https://discord.gg/pprJVBsESd) or the [FAQ](/overview/faq).

