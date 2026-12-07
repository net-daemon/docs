---
id: installation
title: Install NetDaemon runtime
---


You can deploy your NetDaemon apps in several ways:

- Using the NetDaemon Home Assistant add-on
- Using the NetDaemon Docker container
- Custom deployment (will not be covered here)

The examples below use NetDaemon V7 on .NET 11. For existing projects, follow
the [V7 migration guide](upgrade_to_v7.md) before deploying.

## Deploying NetDaemon using the Home Assistant add-on

The V7 add-on supports `aarch64` and `amd64`.

1. In the Home Assistant add-on store, add the NetDaemon repository at
   `https://github.com/net-daemon/homeassistant-addon` if it is not already listed.
2. Select **NetDaemon V7 (.NET 11)** and choose **Install**.
3. Create `/config/netdaemon7` on your Home Assistant host to store your apps.

### Publish and copy compiled NetDaemon apps

Build your project with the .NET 11 SDK and use NetDaemon NuGet packages that
match the add-on version. Publish the project with:

```bash
dotnet publish -c Release -o [outputdir]
```

Copy all files and folders **within** the `[outputdir]`
to `/config/netdaemon7` on your Home Assistant host.

To automate this step, see
[Publish NetDaemon apps with PowerShell](../tutorials/publish_script.md).

### Configure the NetDaemon add-on

In the add-on's **Configuration** tab:

- **App configuration folder** defaults to `/config/netdaemon7`. Change it if
  you deployed your apps to a different folder.
- **Application assembly** is the path to your app's entry DLL relative to that
  folder, for example `NetDaemonApps.dll`. Leave it empty for
  [source deployment](development_source_deploy.md).

Save the configuration and start the add-on.

## Deploy using Docker and the official NetDaemon image

If you're using Home Assistant Core without add-on support,
deploying NetDaemon in a Docker container is a convenient alternative.

:::info
Note: Always use a specific version tag instead of latest
to avoid potential breaking changes.
[Find the version of the latest stable version here](https://github.com/net-daemon/netdaemon/releases)
:::

### Example Docker run configuration

Replace `YOUR_V7_RELEASE_VERSION` with the stable V7 release version that matches
your NetDaemon NuGet packages.

```bash
NETDAEMON_VERSION=YOUR_V7_RELEASE_VERSION
docker run -d \
  --name netdaemon7 \
  --restart=always \
  -e HomeAssistant__Host=192.168.1.4 \
  -e HomeAssistant__Token="eyJhbGciOiJIUz..." \
  -e NetDaemon__ApplicationAssembly=NetDaemonApps.dll \
  -e Logging__LogLevel__Default=Information \
  -e TZ=Europe/Stockholm \
  -v ~/netdaemon_config:/data \
  netdaemon/netdaemon7:"$NETDAEMON_VERSION"
```

### Example using docker-compose.yaml

Create a `.env` file next to your Compose file, replacing the placeholder with
the stable V7 release version:

```text title=".env"
NETDAEMON_VERSION=YOUR_V7_RELEASE_VERSION
```

```yaml
services:
  netdaemon:
    image: netdaemon/netdaemon7:${NETDAEMON_VERSION}
    container_name: netdaemon7
    restart: always
    environment:
      - HomeAssistant__Host=your_ip_or_hostname # use host.docker.internal if HA in container (see section below)
      - HomeAssistant__Token=your_token
      - NetDaemon__ApplicationAssembly=NetDaemonApps.dll
      - Logging__LogLevel__Default=Information  # use Information/Debug/Trace/Warning/Error
      - TZ=Etc/UTC                              # Set your current timezone
    volumes:
      - /config/netdaemon:/data                 # replace /config/netdaemon 
                                                # to your local folder
    # extra_hosts:                              # Enable if HA in 
    #     - "host.docker.internal:host-gateway" # container
```

The same images are also available as `ghcr.io/net-daemon/netdaemon7` with
matching version tags. V7 supports `linux/amd64` and `linux/arm64`.

### Environment variables

The Docker container needs these environment variables to run properly.

| ENV                                         | Description                                                                                                                                                             |
| ------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `HomeAssistant__Host`                       | The host that is running Home Assistant (defaults to `localhost`)                                                                                                       |
| `HomeAssistant__Port`                       | The port Home Assistant is running on (default to `8123`)                                                                                                               |
| `HomeAssistant__Ssl`                       | Set to True if SSL is used to access Home Assistant.                                                                                                               |
| `HomeAssistant__Token`                       | A Long Lived Access Token(LLAT) that NetDaemon can use for the communication with Home Assistant.                                                                        |
| `HomeAssistant__InsecureBypassCertificateErrors`                       | Ignores certificate errors. Please use at own risk.                                                                        |
| `HomeAssistant__WebsocketPath`              | Path to the Home Assistant websocket API (defaults to `api/websocket`). The add-on sets this to `core/websocket`; you normally don't need to change it. |
| `NetDaemon__ApplicationAssembly`            | DLL name for compiled deployments (omit for source deployments) `dllname.dll` |
| `Logging__LogLevel__Default`                | Defaults to Information, values are (Trace, Debug, Information, Warning, Error)                                                                                         |
| `TZ`                                        | You will need to set container time zone to make the scheduler work properly                                                                                            |
| `NetDaemon__ApplicationConfigurationFolder` | If you want to select another folder for your YAML configurations. Standard is `/data`                                                                                  |

### Volumes

| Vol   | Description                                                                                                                                                                    |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| /data | The volume of the NetDaemon folder should be mapped to `/data` |

### Connecting to the Home Assistant container

If you are trying trying to connecto to Home Assistant from the
NetDaemon container, `localhost` will not resolve to the actual host
machines loop-back ip, but rather the NetDaemons container's internal
loopback ip.

If Home Assistant is running either directly on the host or in a container using
`network_mode: host` you will have to configure your NetDaemon container to
resolve the actual ip. This can be achieved by setting the `HomeAssistant__Host`
environment variable to `host.docker.internal`
(and if on Linux, adding the field [extra_hosts](https://docs.docker.com/reference/compose-file/build/#extra_hosts)
with the value `host.docker.internal:host-gateway`)
For more info, see this post on [Stack Overflow](https://stackoverflow.com/questions/24319662/from-inside-of-a-docker-container-how-do-i-connect-to-the-localhost-of-the-mach).

If Home Assistant is not using host mode networking, then the previous method should
work, but you can also set the `HomeAssistant__Host` variable to the name of the
HA container instead, without adding the `extra_hosts` field.
Note, that the LLAT for the user must **not** have the setting
"Local access only" in Home Assistant.
