---
title: "Screenshots: Web Panel and Home Assistant"
description: "Screenshots of the Localkit web panel: device cards, camera live view and the activity timeline, plus PETKIT devices in Home Assistant."
---

# Screenshots

Serial numbers, MAC and IP addresses, secrets, WiFi details and camera pictures are blurred.

## Devices

Every PETKIT device gets a card with its state, its linked Bluetooth devices, a camera tile and its actions. The device page holds its settings and, for camera models, the live view. See [Web UI](./web-ui).

![Device overview: cards with state, linked Bluetooth devices, camera tiles and actions](/localkit-devices-overview-page.webp)
![Device page of a Yumshare Solo](/localkit-devices-edit-page.webp)
![Camera live view on the device page](/localkit-live-view.webp)

## Bluetooth Devices

Bluetooth devices such as the W5 fountain are listed with the WiFi device they are linked to as proxy. See [Bluetooth Devices](../bluetooth-devices/overview).

![Bluetooth device overview](/localkit-bt-devices-overview-page.png)
![Bluetooth device page of an Eversweet fountain](/localkit-bluetooth-edit-page.webp)

## Activities

Feeding, drinking, cleaning and pet visits in one timeline, with the camera snapshot or recording of each. See [Activity Log](./activity-log).

![Activities timeline with snapshots and recordings](/localkit-activities.webp)

## Provisioning

The wizard that sets up a factory-fresh device over Bluetooth, from the browser. See [Bluetooth Provisioning](./provisioning).

![Bluetooth provisioning wizard](/localkit-provisioning.png)

## System

Localkit's own settings and the services it runs, with their logs. See [System Configuration](./configuration).

![System configuration in the Localkit panel](/localkit-configuration.png)
![Services and their logs in the Localkit panel](/localkit-services.png)

## Home Assistant

The same devices in Home Assistant, where Localkit announces them over MQTT discovery. See [Home Assistant](./homeassistant).

![PETKIT Pura Max entities in Home Assistant](/ha-pura-max.webp)
![PETKIT Yumshare Solo entities in Home Assistant](/ha-yumshare-solo.webp)
![PETKIT water fountain entities in Home Assistant](/ha-waterfountain.webp)
![PETKIT K3 odor spray entities in Home Assistant](/ha-k3.png)
