---
# https://vitepress.dev/reference/default-theme-home-page
layout: home
title: Localkit — run PETKIT devices without the cloud
titleTemplate: false
description: "Localkit is a self-hosted, cloudfree server for PETKIT feeders, litter boxes and water fountains: local control, Home Assistant, camera live view."

hero:
  name: "Localkit"
  text: "Documentation"
  tagline: Use your PETKIT Devices Cloudfree
  image:
    src: /logo.svg
    alt: Localkit
  actions:
    - theme: brand
      text: Get Started
      link: /overview/requirements
    - theme: alt
      text: Supported Devices
      link: /supported-devices

features:
  - icon: 🏠
    title: Local Control
    details: Your Petkit devices talk to Localkit on your own network — no cloud, no PetKit account, no external servers.
  - icon: 📶
    title: Set up without the app
    details: Add a factory-fresh device over Bluetooth, straight from the browser — WiFi, server and timezone, without the PetKit app or a DNS redirect. It turns on telnet too, so nothing has to be opened.
    link: /overview/provisioning
    linkText: Bluetooth Provisioning
  - icon: 🎥
    title: Live view and talk back
    details: Watch your cameras over WebRTC with barely any delay, right in the panel, and hold a button to talk through the device's loudspeaker.
    link: /overview/media#live-view
    linkText: Live View
  - icon: 🔌
    title: Works without internet
    details: Not just cloudfree — offline. Everything the panel needs, down to the video player, ships with Localkit.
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

