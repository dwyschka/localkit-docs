---
title: "Installation with Docker Compose"
description: "Install Localkit with Docker Compose: the Localkit server, the MQTT broker and Garage S3 storage, with secrets, macvlan network and HTTPS."
---

# Installation

### Overview

Three containers need to be deployed:

| Container | Image |
|---|---|
| [Localkit](https://github.com/dwyschka/localkit) | `ghcr.io/dwyschka/localkit:main` |
| [Localkit Broker](https://github.com/dwyschka/localkit-broker) | `ghcr.io/dwyschka/localkit-broker:main` |
| Object Storage (Garage S3) | `dxflrs/garage:v2.3.0` |

The Localkit and Broker containers each require their own IP address. The example below uses a macvlan network configuration. Make sure to create the `eth0` macvlan network before starting the containers. The Garage storage container only needs to be reachable by Localkit itself and stays on the internal network.

::: info Why separate IPs?
Since the devices connect on fixed, well-known ports (e.g. 443 for MQTT), port rewriting is not possible. Each container must be reachable on its own IP so that multiple hosts can be served without port conflicts.
:::

::: tip Image tags
`:main` is the released image. `:beta` tracks the `beta` branch and contains the features this documentation describes, including Bluetooth provisioning and the new devices; it is built from every push, like a tag named after any other branch.
:::

The image serves the Web UI over **HTTP on port 80** and **HTTPS on port 443**, with a self-signed certificate that is **generated on first start** and kept in the storage volume (`storage/app/private/certs/server.crt` and `server.key`). Every installation therefore has its own certificate and browsers warn once; or put your own certificate in front of the container. HTTPS is not optional decoration: the [Bluetooth provisioning](./provisioning) wizard and push-to-talk need a secure page. The panel therefore **redirects from HTTP to HTTPS**; the device API is never redirected, because the devices only speak plain HTTP. With the compose file below, the container owns ports 80 and 443 on its own IP and nothing has to be set. When you publish the two on other ports instead (the development `docker-compose.yml` in the repository maps `8080:80` and `8081:443`), set `LOCALKIT_HTTPS_PORT` to the published https port, and `LOCALKIT_HTTPS_REDIRECT=false` keeps only the hint without redirecting — see [Web UI](./web-ui#https-hint).

It also bundles **ffmpeg**, which the camera thumbnails and the live view need. Three long-running services come with it: `localkit-listen` (receives the devices' MQTT traffic) and `localkit-scheduler` (runs the daily cleanup schedule) start on boot, while `localkit-homeassistant` (publishes discovery and subscribes to the command topics) is only started when the integration is enabled under **System → Configuration → Integrations** — see [Home Assistant](./homeassistant#enable).

::: warning Secrets are no longer shipped
The repository used to ship a fixed S3 access key, Garage secrets and the private key of the HTTPS certificate. They are gone: `LOCALKIT_S3_KEY`, `LOCALKIT_S3_SECRET`, `GARAGE_RPC_SECRET`, `GARAGE_ADMIN_TOKEN` and `GARAGE_METRICS_TOKEN` come from your own `.env` (see [Secrets](#secrets) below), and the certificate is generated on first start. The bundled Garage no longer publishes ports `3900` and `3903`. If you ran an earlier version, delete the old public key after the upgrade (`localkit-storage` is the Garage container's name in the compose file below):

```bash
docker exec localkit-storage /garage key delete --yes GKe1fd06e4975f7148c6f4359fa9d50163
```

Recordings are kept. S3 credentials saved in the panel win over `.env`; update them there if you stored them.
:::

::: info Upgrading from an older beta
- **Retention cleanup now actually runs.** The scheduler deletes activity entries older than `LOCALKIT_ACTIVITY_RETENTION_DAYS` (30 days) and recordings older than `LOCALKIT_MEDIA_RETENTION_DAYS` (7 days) every day. Raise the retention under **System → Configuration → Storage** before updating if you want to keep more.
- **One log file per day.** `.env.example` now sets `LOG_STACK=daily` (kept for `LOG_DAILY_DAYS`, default 14 days) in place of `single`. Set it in your own `.env` if it still says `single`.
- **Home Assistant is configured in the panel.** `HOMEASSISTANT_*` and `LOCALKIT_HOMEASSISTANT_ENABLE` are no longer read; a one-time migration imports host, port, credentials, client ID, discovery prefix and the enable flag. TLS, last will, timeout and logging variables are not carried over — set them under **System → Configuration → Integrations**.
:::

### Secrets

The S3 access key, secret and the Garage tokens are read from a `.env` file **next to your `docker-compose.yml`** and must exist before the first start — the compose file below refuses to start without them. Create it once:

```shell
cat >> .env <<EOF
LOCALKIT_S3_KEY=GK$(openssl rand -hex 16)
LOCALKIT_S3_SECRET=$(openssl rand -hex 32)
GARAGE_RPC_SECRET=$(openssl rand -hex 32)
GARAGE_ADMIN_TOKEN=$(openssl rand -hex 32)
GARAGE_METRICS_TOKEN=$(openssl rand -hex 32)
EOF
```

Run it only once — new values for a key Garage already knows keep it from starting. In a checkout of the repository, `./scripts/generate-secrets.sh` does the same and only fills in what is missing.

### Pull Images

```bash
docker pull ghcr.io/dwyschka/localkit:main
docker pull ghcr.io/dwyschka/localkit-broker:main
docker pull dxflrs/garage:v2.3.0
```

### Docker Compose

```yaml
services:
  localkit:
    container_name: localkit
    image: ghcr.io/dwyschka/localkit:main
    cap_add:
      - NET_BIND_SERVICE
    networks:
      localkit:
      eth0:
        ipv4_address: 10.10.46.105
    volumes:
        - localkit-storage:/var/www/html/storage/app
        - localkit-logs:/var/www/html/storage/logs
        - localkit-database:/var/www/html/storage/database
    environment:
        - APP_TIMEZONE=Europe/Berlin
        - DB_CONNECTION=sqlite
        - DB_DATABASE=/var/www/html/storage/database/localkit.sqlite
        # Address devices are told to call; PETKIT_PROVISION_SERVER (whole URL)
        # wins over PETKIT_LOCAL_IP; unset means PetKit's own European API.
        - PETKIT_LOCAL_IP=10.10.46.105
        - LOCALKIT_BROKER_HOST=localkit-broker
        - LOCALKIT_BROKER_PORT=443
        - BYPASS_AUTH=true
        - BYPASS_AUTH_ID=1
        # Device object storage (see "Media & Object Storage")
        - LOCALKIT_STORAGE_ENABLE=true
        # Optional: without it, uploads follow PETKIT_LOCAL_IP.
        - LOCALKIT_STORAGE_ENDPOINT=http://10.10.46.105
        - LOCALKIT_S3_ENDPOINT=http://localkit-storage:3900
        - LOCALKIT_S3_REGION=garage
        - LOCALKIT_S3_BUCKET=localkit
        # From .env, see Secrets above.
        - LOCALKIT_S3_KEY=${LOCALKIT_S3_KEY:?see Secrets}
        - LOCALKIT_S3_SECRET=${LOCALKIT_S3_SECRET:?see Secrets}
    depends_on:
      - localkit-storage
    restart: always

  localkit-broker:
    image: ghcr.io/dwyschka/localkit-broker:main
    container_name: localkit-broker
    networks:
      localkit:
      eth0:
        ipv4_address: 10.10.46.101
    restart: always
    environment:
      - LOCALKIT=http://localkit

  localkit-storage:
    image: dxflrs/garage:v2.3.0
    container_name: localkit-storage
    command: /garage server --single-node --default-bucket
    networks:
      localkit:
    volumes:
      - ./s3/garage.toml:/etc/garage.toml:ro
      - ./s3/meta:/var/lib/garage/meta
      - ./s3/data:/var/lib/garage/data
    environment:
      - GARAGE_DEFAULT_ACCESS_KEY=${LOCALKIT_S3_KEY:?see Secrets}
      - GARAGE_DEFAULT_SECRET_KEY=${LOCALKIT_S3_SECRET:?see Secrets}
      - GARAGE_DEFAULT_BUCKET=localkit
      - GARAGE_RPC_SECRET=${GARAGE_RPC_SECRET:?see Secrets}
      - GARAGE_ADMIN_TOKEN=${GARAGE_ADMIN_TOKEN:?see Secrets}
      - GARAGE_METRICS_TOKEN=${GARAGE_METRICS_TOKEN:?see Secrets}
    restart: unless-stopped

volumes:
  localkit-storage:
  localkit-database:
  localkit-logs:

networks:
  localkit:
  eth0:
    external: true
```

::: info Object storage
`LOCALKIT_STORAGE_ENDPOINT` is the address the **devices** upload to — the macvlan IP of the localkit container, over plain `http://`. Left out, it follows `PETKIT_LOCAL_IP` / `PETKIT_PROVISION_SERVER`. See [Media & Object Storage](./media) for the full reference — including how to use your own S3-compatible provider instead of Garage.
:::

### Garage Configuration

The Garage container needs a minimal `./s3/garage.toml` next to your `docker-compose.yml`:

```toml
metadata_dir = "/var/lib/garage/meta"
data_dir = "/var/lib/garage/data"
db_engine = "lmdb"
replication_factor = 1

# If deployed on raspberry pi you might need this
# lmdb_map_size = "1G"

rpc_bind_addr = "[::]:3901"
rpc_public_addr = "127.0.0.1:3901"
# rpc_secret comes from GARAGE_RPC_SECRET in the compose file.

[s3_api]
s3_region = "garage"
api_bind_addr = "[::]:3900"
```

The RPC secret and the Garage tokens are not part of the file: they come from `.env` (see [Secrets](#secrets)) through the environment variables of the compose file. With the `--single-node --default-bucket` startup flags and the `GARAGE_DEFAULT_*` variables shown above, Garage creates the layout, access key, and `localkit` bucket automatically on first start — no manual Garage setup is needed.

### Create a User

After the containers are running, create an admin user:

::: code-group
```bash [Docker]
docker exec -it localkit php artisan make:filament-user
```
```bash [Docker Compose]
docker compose exec localkit php artisan make:filament-user
```
:::

Then visit the Web UI — you should be logged in automatically. The panel's own settings — Home Assistant, the device defaults, camera and storage — live under **System → Configuration**, see [System Configuration](./configuration).

### Verify Devices

If everything is set up correctly, your devices will appear in the Web UI. A factory-fresh device can be added without the PetKit app through [Bluetooth Provisioning](./provisioning) — the wizard also starts its telnetd, so the telnet models can be set up without opening the device.

