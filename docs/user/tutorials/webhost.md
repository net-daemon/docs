---
id: webhost
title: Add webserver to NetDaemon
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

## Goal

This guide shows how to tweak the original NetDaemon template in order to spin up a Kestrel webserver that hosts
- a minimal API
- a Web API controller
- Blazor server pages (which can even be embedded in lovelace - at least locally.)

You can easily update your existing ND solution by simply following the steps described in this document.

## Motivation
There are scenarios where you want to provide data via RESTful services or WebSocket instead of storing everything in a HA entity.
Or maybe you want to render complex UI without becoming a lovelace wizard, instead leveraging your .NET skills. 
Using Blazor Server and visualizing the output in a lovelace iframe-card might be an option. (Including hassle-free live updates, e.g. from your sensor data.)

## Steps

Change the `SDK` in the `csproj` file to 
```xml
<Project Sdk="Microsoft.NET.Sdk.Web">
```

In `program.cs`, change from `IHostBuilder` to the `WebApplicationBuilder`.
The ND configuration remains the same.

```csharp
var builder = WebApplication.CreateBuilder(args);

builder.Host
    .UseNetDaemonAppSettings()
    .UseNetDaemonDefaultLogging()
    .UseNetDaemonRuntime()
    .UseNetDaemonTextToSpeech()
    .UseNetDaemonMqttEntityManagement()
    .ConfigureServices((_, services) =>
    {
        services
            .AddAppsFromAssembly(Assembly.GetExecutingAssembly())
            .AddNetDaemonStateManager()
            .AddNetDaemonScheduler()
            .AddHomeAssistantGenerated();
    });
```

Configuring MVC and Blazor services
```csharp
// adding MVC / WebAPI controllers
builder.Services.AddControllers();

// Blazor Server
builder.Services.AddRazorPages();
builder.Services.AddServerSideBlazor();
```
Configuring Kestrel Port and certificate
```csharp
// Kestrel on port 10000
// TODO: SSL
builder.WebHost.ConfigureKestrel(options =>
{
    options.ListenAnyIP(10000);
});
```
Defining minimal API operations
```csharp
// minimal API
app.MapGet("/mini", () => "Hello from Minimal API!");
```
Finally setting up Routing and Endpoints
```csharp
// use controller routes
app.MapControllers();

// configure Blazor
app.UseStaticFiles();
app.UseRouting();
app.MapBlazorHub();
app.MapFallbackToPage("/_Host");

await app.RunAsync();
```

### Check the running app

Start the project with **F5**. Open `http://localhost:10000/mini` in a browser.
The other examples require the sample controller and Blazor counter page respectively.

<Tabs>
<TabItem value="mini" label="/mini">

```text title="Minimal API"
Hello from Minimal API!
```

</TabItem>
<TabItem value="controller" label="/api/test">

```text title="Example controller response"
Hello from Controller!
```

</TabItem>
<TabItem value="counter" label="/counter">

```text title="Example Blazor page"
Sun: below_horizon
UTC: 19:47
Current count: 48
```

The sun state and time come from Home Assistant. The counter updates every second.

</TabItem>
</Tabs>

When adding Blazor artifacts from a different solution, search for all occurrences of the old project name and replace it with the new namespace.
In case you still run into problems, close and reopen Visual Studio.

In this demo, I just copied the components of the default Blazor project into the solution and modified only the `Counter.razor` file to show 
how easy it is to inject the ND services and use the generated HA classes.
```csharp
@page "/counter"

<PageTitle>Counter</PageTitle>
<h1>Demo</h1>

<p role="status">Sun: @Entities.Sun.Sun.State</p>
<p role="status">UTC: @Entities.Sensor.TimeUtc.State</p>

<p role="status">Current count: @currentCount</p>
<button class="btn btn-primary" @onclick="IncrementCount">Click me</button>

@code {

    [Inject]
    public IScheduler Scheduler { get; set; } = null!;

    [Inject]
    public Entities Entities { get; set; } = null!;

    protected override void OnInitialized()
    {
        // update the counter automatically every second, using the wellknown IScheduler
        Scheduler.SchedulePeriodic(TimeSpan.FromSeconds(1), async () =>
        {
            await InvokeAsync(() =>
            {
                IncrementCount();
                StateHasChanged();
            });
        });
    }

    private int currentCount = 0;

    private void IncrementCount()
    {
        currentCount++;
    }
}
```

### Publish the Blazor app

Publish the web project to include the static files in `wwwroot`.

1. In Visual Studio's **Solution Explorer**, right-click the web project.
2. Select **Publish** and choose **Folder**.
3. Set the target location to `./publish` and select **Publish**.

Alternatively, run this command in the web project directory.

```bash title="Publish from the command line"
dotnet publish -c Release -o ./publish
```

| Local output | Destination on the Home Assistant host |
| --- | --- |
| Contents of `./publish`, including `wwwroot` | `/config/netdaemon7` |

After copying the files, set [Application assembly](../started/upgrade_to_v7.md#home-assistant-add-on)
to the web project's entry DLL and restart the add-on after each deployment.

### Map the Kestrel port

The host port is unset by default. In the NetDaemon V7 add-on's **Network**
settings, assign an available host port to `10000/tcp`. This example uses
`10000` on both sides.

<ol className="port-map" aria-label="Example port mapping">
  <li>Host <code>10000</code></li>
  <li>Add-on <code>10000/tcp</code></li>
  <li>Kestrel <code>10000</code></li>
</ol>

Save the settings and restart the add-on. Open `/mini` on your Home Assistant
host using the host port you selected.

## Limitations
The Kestrel server will not be available via your Nabu Casa cloud link as it only directs to your HA port on :8123.
