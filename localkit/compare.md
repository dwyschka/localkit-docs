---
title: "Localkit vs HACS Integrations vs PetKit Local"
titleTemplate: false
pageClass: compare-page
description: "How Localkit compares with the PETKIT integrations for Home Assistant in HACS and with PetKit Local: cloud, PETKIT account, Docker, camera live view."
---

# Localkit compared

There are three ways to get PETKIT devices into Home Assistant or under your own control: a **cloud integration** that talks to PETKIT's servers for you, or a **local server** that takes PETKIT's place on your network. Localkit is a local server. This page sets it next to the two best-known HACS integrations and next to PetKit Local, the other local server.

::: info Who wrote this page and how it was checked
This page is written by the Localkit maintainer, so read it as one project's view. The other projects' columns were checked against their own README on GitHub on December 28, 2026. Projects change; if something here is out of date, tell us on [GitHub](https://github.com/dwyschka/localkit/issues) or [Discord](https://discord.gg/pprJVBsESd).
:::

## At a glance

| | Localkit | [home-assistant-petkit](https://github.com/RobertD502/home-assistant-petkit) | [homeassistant_petkit](https://github.com/Jezza34000/homeassistant_petkit) | [PetKit Local](https://github.com/alex-so-3/petkit-local) |
|---|---|---|---|---|
| Kind | Local server | HA cloud integration | HA cloud integration | Local server |
| Talks to the PETKIT cloud | No | Yes | Yes (MQTT to PETKIT's servers) | No (optional proxy mode) |
| Works with the internet unplugged | Yes | No | No | Yes |
| PETKIT account needed | No | Yes | Not stated in the README | Not stated in the README |
| Runs without Home Assistant | Yes (Docker Compose) | No | No | Yes (Docker or HA app) |
| License | AGPL-3.0 | MIT | MIT | GPL-3.0-or-later |
| Install | Docker Compose | HACS or manual | HACS | HA app, Docker Compose or pip |
| Home Assistant | MQTT discovery | Native integration | Native integration | Supported |
| Camera live view | Yes, WebRTC in the panel | Not stated in the README | Yes | Yes, RTSP via go2rtc |
| Own web panel | Yes | No | No | Yes, no authentication of its own; as a Home Assistant app it sits behind HA's login |
| Device setup without the PETKIT app | Yes, [Bluetooth provisioning](./overview/provisioning) | No | No | Yes, Bluetooth provisioning |

## When a cloud integration is the right choice

A HACS integration is the quickest start: install it in Home Assistant, log in, done. Nothing changes on the device and no DNS records are needed. The price is the dependency: the devices stay tied to PETKIT's servers, so the integration stops when the cloud, your internet connection or PETKIT's API changes. home-assistant-petkit lists feeders, litter boxes, fountains and the Air Magicube purifier, and states that it does not support YumShare feeders yet; homeassistant_petkit keeps its device list in its wiki.

## When a local server is the right choice

A local server is for owners who want their devices to work without PETKIT: offline, without an account and without data leaving the house. It takes more setup, because the devices have to be pointed at your server and get a modified firmware.

What Localkit brings to that:

- **No cloud at any point.** Devices sign up, report and take commands on your network. New devices can be set up [over Bluetooth from the browser](./overview/provisioning), without the PETKIT app.
- **A web panel of its own**, with login, device cards, [live view with talk back](./overview/media#live-view), the [activity log](./overview/activity-log) with pet recognition, logs and one-click [updates](./overview/web-ui#updates).
- **Home Assistant is optional.** When you use it, every state and control arrives as a native entity over [MQTT discovery](./overview/homeassistant).
- **Recordings stay with you**, in the bundled storage, a local folder or any S3-compatible service.
- **Detailed device documentation**: each [supported device](./supported-devices) has its own page with every entity, setting and the way it is declouded.

## Next steps

- [Requirements](./overview/requirements) and [Installation with Docker Compose](./overview/installation)
- [Supported PETKIT Devices](./supported-devices)
- [FAQ](./overview/faq)
