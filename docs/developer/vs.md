---
id: vs
title: Visual Studio
---



## Visual studio on Windows host os

Use a Visual Studio version that supports the .NET 11 SDK.
[Install .NET 11](https://dotnet.microsoft.com/download/dotnet/11.0) and check
Visual Studio compatibility before opening the solution.

Fork and clone your net-daemon/netdaemon.

### Debug

Use the `src/debug/DebugHost` project as the startup project. Its sample apps and their YAML configuration are in the project's `apps` folder.

## Setup the environment vars

The easiest way to configure your Home Assistant instance is to set environment variables on the host. `HOMEASSISTANT__HOST` and `HOMEASSISTANT__TOKEN` are required to debug. You may have to restart Visual Studio after setting them. You can also set the same values in `appsettings.json` of the debug host.

| Environment variable | Description |
| ------ | ------ |
| HOMEASSISTANT__TOKEN | Token secret to access the HA instance |
| HOMEASSISTANT__HOST | The IP or hostname of HA |
| HOMEASSISTANT__PORT | The port of Home Assistant (defaults to 8123 if not specified) |
| NETDAEMON__APPLICATIONCONFIGURATIONFOLDER | The folder where NetDaemon searches for app configuration files (defaults to `./apps` in the debug host) |

## Visual studio using containers

Will be supported at a later time