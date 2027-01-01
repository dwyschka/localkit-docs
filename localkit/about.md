---
title: "About Localkit: the Project Behind It"
titleTemplate: false
description: "Who builds Localkit, the self-hosted server for PETKIT devices: maintainer, source code, releases, what it connects to and how to get in touch."
---

# About Localkit

Localkit is a self-hosted server that takes the place of the PETKIT cloud for PETKIT feeders, litter boxes and water fountains. It supports [nine WiFi devices and two Bluetooth devices](./supported-devices), and comes with its own web panel, camera live view and a Home Assistant integration.

## Who builds it

Localkit is written and maintained by [Daniel Wyschka](https://github.com/dwyschka). It would not exist in its current form without the people on the [Credits](./overview/credits) page, who contributed provisioning, reverse engineering, the Bluetooth library for the fountain, and the community on Discord.

## Source code

| Part | Repository |
|---|---|
| Localkit server and web panel | [github.com/dwyschka/localkit](https://github.com/dwyschka/localkit) (AGPL-3.0) |
| Localkit Broker (MQTT) | [github.com/dwyschka/localkit-broker](https://github.com/dwyschka/localkit-broker) |
| This documentation | [github.com/dwyschka/localkit-docs](https://github.com/dwyschka/localkit-docs) |

The container images are published on the GitHub Container Registry as `ghcr.io/dwyschka/localkit` and `ghcr.io/dwyschka/localkit-broker`; see [Installation](./overview/installation).

## Releases

`:main` is the latest release, `:beta` is built from every push to the beta branch. Releases so far:

| Version | Date |
|---|---|
| 1.4.0 | December 28, 2026 |
| 1.3.0 | December 25, 2026 |
| 1.2.0 | August 30, 2026 |
| 1.1.0 | August 4, 2026 |
| 1.0.0 | April 6, 2026 |

What changed in each is in the [changelog](./overview/changelog). Localkit tells you in the panel when a new version is out; nothing installs itself.

## What Localkit connects to

Localkit has no cloud and no account of its own. Your devices, the panel and Home Assistant talk to it on your own network. It reaches out to the internet for the update check against the latest GitHub release and the OTA repository (switch it off with `LOCALKIT_UPDATE_CHECK`) and for firmware downloads from the OTA repository, which you can point elsewhere under **System → Configuration → Devices**.

## Open source, free, and how to help

Localkit is open source under the [GNU AGPL-3.0](https://github.com/dwyschka/localkit/blob/main/LICENSE): you can read, change and share the code. If you share a changed version, or run one as a network service for others, its source has to be available under the same license. It is free and stays free; no feature is held back for supporters. If you want to help, report bugs, help with a [device that is not supported yet](./unsupported-device), or see [Support the Localkit Project](./support).

## Contact

- [Discord](https://discord.gg/pprJVBsESd) for questions and help with setup
- [GitHub issues](https://github.com/dwyschka/localkit/issues) for bugs and feature requests
- Email: support@localkit.io
