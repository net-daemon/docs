---
id: app_model_host_setup
title: Host setup reference
---

Your `program.cs` builds a .NET host and registers NetDaemon on it with extension methods. This page lists those methods and what each one does. For a complete example, see [AppModel](app_model.md).

Most methods come in two forms:

- an `IServiceCollection` method (`Add...`), for `Host.CreateApplicationBuilder(args)` and `builder.Services`, which the [AppModel](app_model.md) example uses
- an `IHostBuilder` method (`Use...`), for `Host.CreateDefaultBuilder(args)`, which the project templates use

The two forms register the same services, so use the one that matches your host. The exception is `UseNetDaemonAppSettings()`: only the `IHostBuilder` form also binds the `NetDaemon` settings section.

## Runtime and configuration

| Method | Extends | Description |
|---|---|---|
| `AddNetDaemonRuntime()` | `IServiceCollection` | Registers the runtime: the background service that keeps the connection to Home Assistant and loads and unloads apps, the Home Assistant client, the app-scoped `IHaContext`, and the `HomeAssistant` settings section |
| `UseNetDaemonRuntime()` | `IHostBuilder` | Same as `AddNetDaemonRuntime()` |
| `UseNetDaemonAppSettings()` | `IHostApplicationBuilder` | Adds the YAML app configuration files from the folder set in `NetDaemon:ApplicationConfigurationFolder` to the configuration. Unlike the `IHostBuilder` form, it doesn't bind the `NetDaemon` settings section. Call `ConfigureNetDaemonServices()` for that |
| `UseNetDaemonAppSettings()` | `IHostBuilder` | Calls `RegisterAppSettingsJsonToHost()`, `RegisterYamlSettings()` and `ConfigureNetDaemonServices()` |
| `RegisterAppSettingsJsonToHost()` | `IHostBuilder` | Adds `appsettings.json` to the host configuration, so its values can be used in `ConfigureAppConfiguration` |
| `RegisterYamlSettings()` | `IHostBuilder` | Adds the YAML app configuration files from the folder set in `NetDaemon:ApplicationConfigurationFolder`. Call `RegisterAppSettingsJsonToHost()` first |
| `ConfigureNetDaemonServices()` | `IServiceCollection` | Binds the `NetDaemon` settings section |

If you need to do something between these steps, replace `UseNetDaemonAppSettings()` on an `IHostBuilder` with `.RegisterAppSettingsJsonToHost().RegisterYamlSettings()` and call `services.ConfigureNetDaemonServices()` in `ConfigureServices`.

### App configuration files

These `IConfigurationBuilder` methods add app configuration files to the configuration. They search the folder and all its subfolders. A folder that doesn't exist is ignored.

| Method | Description |
|---|---|
| `AddYamlAppConfigs(IConfiguration configuration)` | Adds the YAML files from the folder set in `NetDaemon:ApplicationConfigurationFolder` of `configuration` |
| `AddYamlAppConfig(string appConfigPath)` | Adds all YAML files in `appConfigPath` |
| `AddJsonAppConfig(string appConfigPath)` | Adds all `*.json` files in `appConfigPath` |

```csharp
hostBuilder.ConfigureAppConfiguration((context, config) =>
{
    config.AddYamlAppConfigs(context.Configuration);
});
```

## Adding apps

| Method | Description |
|---|---|
| `AddAppsFromAssembly(Assembly assembly)` | Adds all apps (classes with the `[NetDaemonApp]` attribute) from the assembly |
| `AddNetDaemonApp<TAppType>()` | Adds a single app class |
| `AddNetDaemonApp(Type type)` | Adds a single app class |
| `AddNetDaemonApp(string id, Delegate handler, bool focus = false)` | Adds a lightweight app that runs `handler` when it starts. The handler's parameters are resolved from dependency injection. If the handler returns an `IDisposable` or `IAsyncDisposable`, it is disposed when the app stops. Set `focus` to `true` to treat it like an app with the [`[Focus]` attribute](../advanced/dev_workflow.md#test-individual-applications-in-development-environment) |
| `AddAppsFromSource(bool useDebug = false)` | Compiles the `.cs` files in the folder set in `NetDaemon:ApplicationConfigurationFolder` (and its subfolders) at startup and adds the apps they contain. This is what [source deployment](../started/development_source_deploy.md) uses. Set `useDebug` to `true` to compile without optimizations and with debug symbols |
| `AddNetDaemonAppModel()` | Registers the basic services of the application model. The methods above call it for you, so you only need it when you build your own host |

All of these extend `IServiceCollection`.

:::note

`AddAppsFromSource()` reads `NetDaemon:ApplicationConfigurationFolder` as soon as you call it. With `Host.CreateApplicationBuilder`, call `builder.Services.ConfigureNetDaemonServices()` before `AddAppsFromSource()`. Otherwise the folder is empty and NetDaemon fails at startup.

:::

### Registering services from source-deployed apps

With `AddAppsFromSource()`, your apps are compiled at runtime, so `program.cs` can't reference their types. To register your own services, add a public static method with the `[ServiceCollectionExtension]` attribute to your app code. It must take a single `IServiceCollection` parameter. NetDaemon calls it after compiling the apps:

```csharp
using Microsoft.Extensions.DependencyInjection;
using NetDaemon.AppModel;

public static class MyServices
{
    [ServiceCollectionExtension]
    public static void RegisterServices(IServiceCollection services)
    {
        services.AddSingleton<IMyService, MyService>();
    }
}
```

## HassModel

| Method | Extends | Description |
|---|---|---|
| `AddScopedHaContext()` | `IServiceCollection` | Registers `IHaContext`, `IHaRegistry` and the related services, scoped to each app. `AddNetDaemonRuntime()` already calls it |
| `UseAppScopedHaContext()` | `IHostBuilder` | Same as `AddScopedHaContext()` |

## Extensions

| Method | Extends | Description |
|---|---|---|
| `AddNetDaemonStateManager()` | `IServiceCollection` | Lets you start and stop apps from Home Assistant. See [AppModel](app_model.md) |
| `AddNetDaemonDefaultLogging()` / `UseNetDaemonDefaultLogging()` | `IServiceCollection` / `IHostBuilder` | Adds the default Serilog logging. See [Custom logging](custom_logging.md) |
| `AddNetDaemonScheduler()` | `IServiceCollection` | Registers `IScheduler` and `INetDaemonScheduler`. See [Scheduling](../extensions/scheduling.md) |
| `AddSunEventScheduler(decimal latitude, decimal longitude)` | `IServiceCollection` | Registers `ISunEventScheduler` for the given coordinates, and the scheduler. See [Scheduling](../extensions/scheduling.md) |
| `AddNetDaemonTextToSpeech()` / `UseNetDaemonTextToSpeech()` | `IServiceCollection` / `IHostBuilder` | Registers `ITextToSpeechService`. See [Text-to-speech](../extensions/tts.md) |
| `AddNetDaemonMqttEntityManagement()` / `UseNetDaemonMqttEntityManagement()` | `IServiceCollection` / `IHostBuilder` | Registers `IMqttEntityManager` and binds the `Mqtt` settings section. See [MQTT Entity Manager](../extensions/mqttEntityManager.md) |
| `AddHomeAssistantGenerated()` | `IServiceCollection` | Generated by the code generator. See [Code generator](../hass_model/hass_model_codegen.md) |
